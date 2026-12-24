import { useState } from 'react';
import { MessageCircle, X, ExternalLink } from 'lucide-react';

interface WhatsAppWidgetProps {
  clinicName: string;
  whatsappNumber: string;
  defaultGreeting: string;
}

function buildSafeWhatsAppUrl(number: string, text: string): string {
  const digits = number.replace(/[^\d]/g, '').slice(0, 15) || '905325550148';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text.slice(0, 500))}`;
}

export function WhatsAppWidget({
  clinicName,
  whatsappNumber,
  defaultGreeting,
}: WhatsAppWidgetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(defaultGreeting);

  const href = buildSafeWhatsAppUrl(whatsappNumber, draft.trim() || defaultGreeting);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp mesaj penceresi"
          className="w-[310px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between bg-[#0C2340] px-4 py-3 text-white">
            <div>
              <p className="font-display text-sm font-semibold">{clinicName}</p>
              <p className="text-xs text-slate-300">WhatsApp Bilgi ve Randevu Hattı</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 p-4">
            <p className="text-xs leading-relaxed text-slate-600">
              Sorunuzu veya tercih ettiğiniz randevu gününü yazıp doğrudan WhatsApp üzerinden ekibimize iletebilirsiniz.
            </p>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              maxLength={500}
              aria-label="WhatsApp mesajınız"
              className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B63B6] focus:outline-none"
              placeholder="Mesajınızı yazın..."
            />
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B63B6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#094F94]"
            >
              <span>WhatsApp ile Gönder</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          if (!open) setDraft(defaultGreeting);
          setOpen((prev) => !prev);
        }}
        className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0C2340] px-5 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:scale-[1.02] hover:bg-[#0B63B6]"
        aria-expanded={open}
        aria-label="WhatsApp üzerinden yazın"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="whitespace-nowrap">WhatsApp</span>
      </button>
    </div>
  );
}
