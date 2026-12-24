import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteSettings } from '../types/clinic.ts';
import type { UIStrings } from '../i18n/translations.ts';

interface ContactPageProps {
  settings: SiteSettings;
  t: UIStrings;
}

export function ContactPage({ settings, t }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const waDigits = settings.whatsappNumber.replace(/[^\d]/g, '').slice(0, 15) || '905306468292';
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(settings.whatsappGreeting)}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);

    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) {
      setError(t.contact.validationError);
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
        setError(data?.error || t.contact.sendError);
        return;
      }
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setError(t.contact.connectionError);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-b border-slate-200 pb-8">
          <p className="text-sm font-semibold text-[#0B63B6]">{t.contact.kicker}</p>
          <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
            {t.contact.heading}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{t.contact.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0B63B6]" />
                <div>
                  <p className="text-sm font-semibold text-[#0C2340]">{t.contact.addressLabel}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {settings.city ? `${settings.address}, ${settings.city}` : settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0B63B6]" />
                <div>
                  <p className="text-sm font-semibold text-[#0C2340]">{t.contact.phoneLabel}</p>
                  <p className="mt-1 text-sm tabular-nums text-slate-600" dir="ltr">
                    {settings.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0B63B6]" />
                <div>
                  <p className="text-sm font-semibold text-[#0C2340]">{t.contact.emailLabel}</p>
                  <p className="mt-1 text-sm text-slate-600" dir="ltr">
                    {settings.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F2F7FC] p-5">
              <p className="font-display text-sm font-bold text-[#0C2340]">
                {t.contact.hoursHeading}
              </p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">{t.contact.weekdays}</dt>
                  <dd className="font-medium tabular-nums text-[#0C2340]" dir="ltr">
                    {settings.workingHoursWeekdays}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">{t.contact.saturday}</dt>
                  <dd className="font-medium tabular-nums text-[#0C2340]" dir="ltr">
                    {settings.workingHoursSaturday}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">{t.contact.sunday}</dt>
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
              <span>{t.contact.whatsappButton}</span>
            </a>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-[#0C2340]">
              {t.contact.formHeading}
            </h2>
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#0B63B6]" />
                <p className="font-display mt-4 text-lg font-bold text-[#0C2340]">
                  {t.contact.sentTitle}
                </p>
                <p className="mt-2 text-sm text-slate-600">{t.contact.sentDesc}</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 h-10 rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {t.contact.newMessageBtn}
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
                      {t.contact.nameLabel}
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
                      {t.contact.emailFieldLabel}
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      dir="ltr"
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
                      {t.contact.phoneFieldLabel}
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      dir="ltr"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm tabular-nums focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-subject" className="mb-1.5 block text-sm font-medium text-slate-700">
                      {t.contact.subjectLabel}
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      maxLength={160}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t.contact.subjectPlaceholder}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="c-message" className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t.contact.messageLabel}
                  </label>
                  <textarea
                    id="c-message"
                    required
                    rows={5}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.contact.messagePlaceholder}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B63B6] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="h-12 rounded-lg bg-[#0B63B6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#094F94] disabled:opacity-60"
                >
                  {sending ? t.contact.sendingButton : t.contact.sendButton}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
