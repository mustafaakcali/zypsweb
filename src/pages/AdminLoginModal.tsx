import { useEffect, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, email: string) => void;
}

export function AdminLoginModal({ open, onClose, onAuthenticated }: AdminLoginModalProps) {
  const [requiresSetup, setRequiresSetup] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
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
      setError('Girdiğiniz şifreler eşleşmiyor.');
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
        setError(data?.error || 'İşlem tamamlanamadı.');
        return;
      }
      onAuthenticated(data.token, data.email);
      onClose();
    } catch {
      setError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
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
                  ? 'Kontrol Ediliyor...'
                  : requiresSetup
                    ? 'İlk Yönetici Kurulumu'
                    : 'Yönetici Girişi'}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {requiresSetup
                ? 'Henüz yönetici hesabı tanımlanmadı. Kendi e-posta ve güçlü şifrenizi oluşturarak paneli kilitleyin.'
                : 'Site içeriklerini, fotoğrafları ve randevuları yönetmek için giriş yapın.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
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
              Yönetici E-posta Adresi
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@klinik.com"
              className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0B63B6] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Şifre
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete={requiresSetup ? 'new-password' : 'current-password'}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={requiresSetup ? 'En az 10 karakter (A-Z, a-z, 0-9)' : 'Şifreniz'}
              className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0B63B6] focus:outline-none"
            />
          </div>

          {requiresSetup && (
            <div>
              <label
                htmlFor="admin-password-confirm"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Şifre Tekrar
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                required
                autoComplete="new-password"
                maxLength={128}
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                placeholder="Şifrenizi tekrar girin"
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
              ? 'Doğrulanıyor...'
              : requiresSetup
                ? 'Yönetici Hesabını Oluştur ve Giriş Yap'
                : 'Giriş Yap'}
          </button>

          <p className="text-center text-xs text-slate-500">
            Şifreler sunucuda güçlü tek yönlü hash ile korunur ve 5 hatalı denemede giriş geçici olarak kilitlenir.
          </p>
        </form>
      </div>
    </div>
  );
}
