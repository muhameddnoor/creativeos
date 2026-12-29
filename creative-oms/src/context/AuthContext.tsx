import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
  BOOTSTRAP_OWNER_EMAIL,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { StaffUser, UserRole } from '../types/oms';

interface AuthContextValue {
  user: StaffUser | null;
  authReady: boolean;
  loading: boolean;
  isLiveAuth: boolean;
  isFirebaseSignedIn: boolean;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginDemoRole: (role: UserRole) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_USER_KEY = 'cr_oms_demo_staff';
const REMEMBERED_USER_KEY = 'cr_oms_remembered_staff_v1';

async function resolveStaffUser(fbUser: FirebaseUser): Promise<StaffUser | null> {
  if (!db) return null;
  const userPath = `users/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', fbUser.uid));
    if (snap.exists() && snap.data().active === true) {
      return {
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: String(snap.data().displayName || fbUser.displayName || fbUser.email || 'Staff'),
        role: snap.data().role as UserRole,
        active: true,
      };
    }

    // Bootstrap primary verified owner automatically on first sign-in
    const isOwnerEmail =
      fbUser.emailVerified === true &&
      (fbUser.email || '').toLowerCase() === BOOTSTRAP_OWNER_EMAIL.toLowerCase();

    if (isOwnerEmail) {
      const ownerDoc: StaffUser & { createdAt: string } = {
        uid: fbUser.uid,
        email: fbUser.email || BOOTSTRAP_OWNER_EMAIL,
        displayName: fbUser.displayName || 'CREATIVE® Owner',
        role: 'OWNER',
        active: true,
        createdAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'users', fbUser.uid), ownerDoc, { merge: true });
      } catch (writeErr) {
        handleFirestoreError(writeErr, OperationType.WRITE, userPath);
      }
      return {
        uid: ownerDoc.uid,
        email: ownerDoc.email,
        displayName: ownerDoc.displayName,
        role: 'OWNER',
        active: true,
      };
    }

    return null;
  } catch (err) {
    console.warn('Unable to load staff profile:', err);
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    // 1. Restore remembered username/password login automatically (first-time login only)
    try {
      const remembered = localStorage.getItem(REMEMBERED_USER_KEY);
      if (remembered) {
        const parsed = JSON.parse(remembered) as StaffUser;
        if (parsed && parsed.uid && parsed.active) {
          setUser(parsed);
          setAuthReady(true);
          setLoading(false);
          return;
        }
      }
    } catch { /* ignore */ }

    if (isFirebaseConfigured && auth && db) {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
          setUser(null);
          setAuthReady(true);
          setLoading(false);
          return;
        }
        const staff = await resolveStaffUser(fbUser);
        if (!staff) {
          await signOut(auth!);
          setUser(null);
        } else {
          setUser(staff);
        }
        setAuthReady(true);
        setLoading(false);
      });
      return () => unsub();
    }

    try {
      const raw = sessionStorage.getItem(DEMO_USER_KEY);
      if (raw) setUser(JSON.parse(raw) as StaffUser);
    } catch {
      /* ignore */
    }
    setAuthReady(true);
    setLoading(false);
  }, []);

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth) {
      return { ok: false, error: 'Firebase is not configured.' };
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const staff = await resolveStaffUser(cred.user);
      if (!staff) {
        await signOut(auth);
        return {
          ok: false,
          error: 'هذا الحساب غير مصرح له بالدخول. تواصل مع المالك لإضافة الحساب في users/{uid}.',
        };
      }
      setUser(staff);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      return { ok: false, error: msg.includes('popup-closed') ? 'تم إغلاق نافذة تسجيل الدخول.' : 'تعذر تسجيل الدخول بـ Google.' };
    }
  };

  const login = async (email: string, password: string) => {
    const cleanUser = email.trim();
    if (!cleanUser || !password) {
      return { ok: false, error: 'يرجى إدخال اسم المستخدم وكلمة المرور.' };
    }

    // 1. Try server-side username/password login (remembered in localStorage after first login)
    try {
      const res = await fetch('/api/os/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
      });
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; user?: StaffUser };
        if (data?.ok && data.user) {
          localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify(data.user));
          setUser(data.user);
          return { ok: true };
        }
      } else if (!cleanUser.includes('@')) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        return { ok: false, error: errData.error || 'اسم المستخدم أو كلمة المرور غير صحيحة.' };
      }
    } catch { /* fall through to Firebase/local if server unavailable */ }

    if (isFirebaseConfigured && auth && cleanUser.includes('@')) {
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanUser, password);
        const staff = await resolveStaffUser(cred.user);
        if (!staff) {
          await signOut(auth);
          return { ok: false, error: 'الحساب غير مفعّل في صلاحيات الإدارة (users/{uid}).' };
        }
        setUser(staff);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'بيانات الدخول غير صحيحة.',
        };
      }
    }

    return { ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' };
  };

  const loginDemoRole = (role: UserRole) => {
    const names: Record<UserRole, string> = {
      OWNER: 'CREATIVE OS Owner',
      PARTNER: 'Partner (Co-Manager)',
      ADMIN: 'Operations Admin',
      PRODUCTION: 'Production Lead',
      SHIPPING: 'Shipping Coordinator',
    };
    const staff: StaffUser = {
      uid: `staff-${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@creative-eg.internal`,
      displayName: names[role],
      role,
      active: true,
    };
    localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify(staff));
    sessionStorage.setItem(DEMO_USER_KEY, JSON.stringify(staff));
    setUser(staff);
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth).catch(() => {});
    }
    localStorage.removeItem(REMEMBERED_USER_KEY);
    sessionStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
  };

  const isFirebaseSignedIn = Boolean(isFirebaseConfigured && auth && auth.currentUser);

  return (
    <AuthContext.Provider value={{ user, authReady, loading, isLiveAuth: isFirebaseConfigured, isFirebaseSignedIn, loginWithGoogle, login, loginDemoRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
