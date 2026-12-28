import React, { useState } from 'react';
import { Lock, Shield, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/oms';

export const LoginScreen: React.FC = () => {
  const { loginWithGoogle, login, loginDemoRole, isLiveAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogle = async () => {
    setErr('');
    setBusy(true);
    const res = await loginWithGoogle();
    if (!res.ok) setErr(res.error || 'Access denied');
    setBusy(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const res = await login(email, password);
    if (!res.ok) setErr(res.error || 'Access denied');
    setBusy(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="glass-card w-full max-w-md space-y-5 rounded-3xl p-7">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase">CREATIVE</span>
            <h1 className="mt-1 text-2xl font-extrabold text-[#0b0d10]">دخول الإدارة فقط</h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              {isLiveAuth ? 'Firebase Live Auth & Firestore — صلاحيات RBAC محمية.' : 'وضع المعاينة المحلية (RBAC مغلق — بدون تسجيل عام).'}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-100 p-3 text-[#0b0d10]">
            <Lock className="h-5 w-5" />
          </div>
        </div>

        {isLiveAuth && (
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0b0d10] transition hover:bg-slate-50 disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.7 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.6c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8z" />
              <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.4 7.3 24 12 24z" />
              <path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z" />
              <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.6 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z" />
            </svg>
            {busy ? 'جاري التحقق...' : 'الدخول بحساب Google (الإدارة)'}
          </button>
        )}

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 font-mono text-[10px] text-zinc-500 uppercase">أو بالبريد الإلكتروني</span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Staff Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@creative-eg.com" className="oms-input" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" className="oms-input" />
          </div>
          {err && <p className="text-xs font-medium text-[#d92d20]">{err}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#0b0d10] py-2.5 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:opacity-50">
            تسجيل الدخول إلى لوحة التحكم
          </button>
        </form>

        {!isLiveAuth && (
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Shield className="h-3.5 w-3.5 text-[#0b0d10]" /> دخول سريع للتجربة (أدوار مصرح لها):
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['OWNER', 'ADMIN', 'PRODUCTION', 'SHIPPING'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => loginDemoRole(role)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-[#0b0d10] transition hover:border-[#0b0d10] hover:bg-slate-100"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}

        <a href="/" className="flex items-center justify-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-[#0b0d10]">
          <ArrowLeft className="h-3.5 w-3.5" /> العودة إلى المتجر (Storefront)
        </a>
      </div>
    </div>
  );
};
