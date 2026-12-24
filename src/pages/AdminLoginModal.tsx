import { useEffect, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { PanelUserRole } from '../types/clinic.ts';
import type { UIStrings } from '../i18n/translations.ts';

interface AdminLoginModalProps {
  open: boolean;
  t: UIStrings;
  onClose: () => void;
  onAuthenticated: (token: string, email: string, role: PanelUserRole) => void;
}

export function AdminLoginModal({ open, t, onClose, onAuthenticated }: AdminLoginModalProps) {
  const [requiresSetup, setRequiresSetup] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setEmail('');
    setPassword('');
    setPasswordConfirm('');
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data) => setRequiresSetup(Boolean(data?.requiresSetup)))
      .catch(() => setRequiresSetup(false));
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requiresSetup && password !== passwordConfirm) {
      setError(t.login.mismatchError);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = requiresSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.requiresSetup) {
          setRequiresSetup(true);
        }
        setError(data?.error || t.login.genericError);
        return;
      }
      const role: PanelUserRole = data?.role === 'user' ? 'user' : 'admin';
      setEmail('');
      setPassword('');
      setPasswordConfirm('');
      onAuthenticated(data.token, data.email, role);
      onClose();
    } catch {
      setError(t.login.connectionError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08182B]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <div className="flex items-center gap-2 text-[#0B63B6]">
              {requiresSetup ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <Lock className="h-5 w-5" />
              )}
              <h2 id="admin-login-title" className="font-display text-lg font-bold text-[#0C2340]">
                {requiresSetup === null
                  ? t.login.checking
                  : requiresSetup
                    ? t.login.setupTitle
                    : t.login.loginTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {requiresSetup ? t.login.setupSubtitle : t.login.loginSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            aria-label={t.login.closeLabel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate autoComplete="off">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              {t.login.emailLabel}
            </label>
            <input
              id="admin-email"
              name="panel_login_email"
              type="email"
              dir="ltr"
              required
              autoComplete="off"
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@klinik.com"
              className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0B63B6] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              {t.login.passwordLabel}
            </label>
            <input
              id="admin-password"
              type="password"
              dir="ltr"
              required
              autoComplete={requiresSetup ? 'new-password' : 'current-password'}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                requiresSetup ? t.login.passwordPlaceholderSetup : t.login.passwordPlaceholderLogin
              }
              className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0B63B6] focus:outline-none"
            />
          </div>

          {requiresSetup && (
            <div>
              <label
                htmlFor="admin-password-confirm"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {t.login.passwordConfirmLabel}
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                dir="ltr"
                required
                autoComplete="new-password"
                maxLength={128}
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                placeholder={t.login.passwordConfirmPlaceholder}
                className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0B63B6] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || requiresSetup === null}
            className="h-11 w-full rounded-lg bg-[#0B63B6] text-sm font-semibold text-white transition-colors hover:bg-[#094F94] disabled:opacity-60"
          >
            {submitting
              ? t.login.submitting
              : requiresSetup
                ? t.login.submitSetup
                : t.login.submitLogin}
          </button>

          <p className="text-center text-xs text-slate-500">{t.login.securityNote}</p>
        </form>
      </div>
    </div>
  );
}
