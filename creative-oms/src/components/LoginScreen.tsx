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
    <div className="flex min-h-screen items-center justify-center bg-[var(--os-bg)] p-4">
      <div className="os-card w-full max-w-md space-y-5 rounded-3xl p-7">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[var(--os-text-muted)] uppercase">
              CREATIVE OS
            </span>
            <h1 className="mt-1 text-2xl font-bold text-[var(--os-text)]">دخول الإدارة</h1>
            <p className="mt-0.5 text-xs text-[var(--os-text-secondary)]">
              {isLiveAuth
                ? 'لوحة التحكم الخاصة بالمالك والشريك — دخول محمي.'
                : 'وضع المعاينة المحلية (OWNER / PARTNER).'}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--os-border)] bg-[var(--os-surface)] p-3 text-[var(--os-text)]">
            <Lock className="h-5 w-5" />
          </div>
        </div>

        {isLiveAuth && (
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="os-btn-ghost flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.7 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.6c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8z" />
              <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.4 7.3 24 12 24z" />
              <path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z" />
              <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.6 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z" />
            </svg>
            {busy ? 'جاري التحقق...' : 'الدخول بحساب Google'}
          </button>
        )}

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-[var(--os-border)]" />
          <span className="mx-3 font-mono text-[10px] text-[var(--os-text-muted)] uppercase">أو بالبريد</span>
          <div className="flex-grow border-t border-[var(--os-border)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--os-text-secondary)]">اسم المستخدم أو البريد (Username / Email)</label>
            <input
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="creative"
              className="os-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--os-text-secondary)]">كلمة المرور (Password)</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="os-input"
            />
          </div>
          {err && <p className="text-xs font-medium text-[var(--os-danger)]">{err}</p>}
          <button
            type="submit"
            disabled={busy}
            className="os-btn-primary w-full rounded-xl py-2.5 text-sm font-bold disabled:opacity-50"
          >
            دخول إلى CREATIVE OS
          </button>
          <p className="text-center text-[11px] text-[var(--os-text-muted)]">
            يُكتب اسم المستخدم وكلمة المرور أول مرة فقط ويتم حفظ الدخول تلقائياً.
          </p>
        </form>

        {!isLiveAuth && (
          <div className="space-y-2 border-t border-[var(--os-border)] pt-4">
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--os-text-muted)]">
              <Shield className="h-3.5 w-3.5" /> دخول سريع للتجربة:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['OWNER', 'PARTNER'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => loginDemoRole(role)}
                  className="os-btn-ghost rounded-xl px-3 py-2 font-mono text-xs font-semibold"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}

        <a
          href="/"
          className="flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--os-text-muted)] hover:text-[var(--os-text)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> العودة إلى المتجر
        </a>
      </div>
    </div>
  );
};
