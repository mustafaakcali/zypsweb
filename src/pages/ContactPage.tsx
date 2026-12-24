import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteSettings } from '../types/clinic.ts';

interface ContactPageProps {
  settings: SiteSettings;
}

export function ContactPage({ settings }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const waDigits = settings.whatsappNumber.replace(/[^\d]/g, '').slice(0, 15) || '905325550148';
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(settings.whatsappGreeting)}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);

    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) {
      setError('Lütfen ad, geçerli e-posta ve en az 10 karakterlik mesaj girin.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Mesajınız gönderilemedi.');
        return;
      }
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Bağlantı hatası oluştu. Lütfen tekrar deneyin.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-b border-slate-200 pb-8">
          <p className="text-sm font-semibold text-[#0B63B6]">İletişim</p>
          <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
            Kliniğimize ulaşın
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Sorularınız, ön bilgi talepleriniz veya randevu değişiklikleri için telefon, WhatsApp veya iletişim formunu kullanabilirsiniz.
          </p>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0B63B6]" />
                <div>
                  <p className="text-sm font-semibold text-[#0C2340]">Adres</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {settings.address}, {settings.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0B63B6]" />
                <div>
                  <p className="text-sm font-semibold text-[#0C2340]">Telefon</p>
                  <p className="mt-1 text-sm tabular-nums text-slate-600">{settings.phone}</p>
                  <p className="text-xs tabular-nums text-slate-500">
                    Acil hat: {settings.emergencyPhone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0B63B6]" />
                <div>
                  <p className="text-sm font-semibold text-[#0C2340]">E-posta</p>
                  <p className="mt-1 text-sm text-slate-600">{settings.email}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F2F7FC] p-5">
              <p className="font-display text-sm font-bold text-[#0C2340]">Çalışma Saatleri</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Pazartesi – Cuma</dt>
                  <dd className="font-medium tabular-nums text-[#0C2340]">
                    {settings.workingHoursWeekdays}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Cumartesi</dt>
                  <dd className="font-medium tabular-nums text-[#0C2340]">
                    {settings.workingHoursSaturday}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Pazar</dt>
                  <dd className="font-medium text-slate-500">{settings.workingHoursSunday}</dd>
                </div>
              </dl>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-[#0C2340] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0B63B6]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>WhatsApp Üzerinden Yazın</span>
            </a>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-[#0C2340]">Bize Mesaj Gönderin</h2>
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#0B63B6]" />
                <p className="font-display mt-4 text-lg font-bold text-[#0C2340]">
                  Mesajınız iletildi
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Ekibimiz en kısa sürede e-posta veya telefon ile dönüş yapacaktır.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 h-10 rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Yeni Mesaj Yaz
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Adınız Soyadınız *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                      E-posta Adresiniz *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Telefon (isteğe bağlı)
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm tabular-nums focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-subject" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Konu
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      maxLength={160}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Örn. İmplant bilgi talebi"
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="c-message" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Mesajınız *
                  </label>
                  <textarea
                    id="c-message"
                    required
                    rows={5}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Sorularınızı buraya yazabilirsiniz..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B63B6] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="h-12 rounded-lg bg-[#0B63B6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#094F94] disabled:opacity-60"
                >
                  {sending ? 'Gönderiliyor...' : 'Mesajı Gönder'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
