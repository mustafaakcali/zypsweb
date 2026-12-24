import { useEffect, useState, type FormEvent } from 'react';
import { CalendarCheck, CheckCircle2, Clock } from 'lucide-react';
import type { Doctor, Treatment } from '../types/clinic.ts';

interface AppointmentSectionProps {
  doctors: Doctor[];
  treatments: Treatment[];
  preselectedTreatmentId?: string;
  preselectedDoctorId?: string;
}

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
];

function getTodayYmd(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function AppointmentSection({
  doctors,
  treatments,
  preselectedTreatmentId,
  preselectedDoctorId,
}: AppointmentSectionProps) {
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [treatmentId, setTreatmentId] = useState(preselectedTreatmentId || treatments[0]?.id || '');
  const [doctorId, setDoctorId] = useState(preselectedDoctorId || doctors[0]?.id || '');
  const [preferredDate, setPreferredDate] = useState(getTodayYmd());
  const [preferredTime, setPreferredTime] = useState('10:30');
  const [notes, setNotes] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedTreatmentId) setTreatmentId(preselectedTreatmentId);
  }, [preselectedTreatmentId]);

  useEffect(() => {
    if (preselectedDoctorId) setDoctorId(preselectedDoctorId);
  }, [preselectedDoctorId]);

  useEffect(() => {
    if (!treatmentId && treatments[0]?.id) setTreatmentId(treatments[0].id);
  }, [treatments, treatmentId]);

  useEffect(() => {
    if (!doctorId && doctors[0]?.id) setDoctorId(doctors[0].id);
  }, [doctors, doctorId]);

  useEffect(() => {
    if (!doctorId || !preferredDate) return;
    let active = true;
    fetch(`/api/public/availability?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(preferredDate)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.bookedSlots)) {
          setBookedSlots(data.bookedSlots);
          if (data.bookedSlots.includes(preferredTime)) {
            const firstFree = TIME_SLOTS.find((s) => !data.bookedSlots.includes(s));
            if (firstFree) setPreferredTime(firstFree);
          }
        }
      })
      .catch(() => {
        if (active) setBookedSlots([]);
      });
    return () => {
      active = false;
    };
  }, [doctorId, preferredDate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessCode(null);

    if (patientName.trim().length < 3) {
      setError('Lütfen ad ve soyadınızı girin.');
      return;
    }
    if (phone.replace(/[^\d]/g, '').length < 10) {
      setError('Lütfen geçerli bir telefon numarası girin.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: patientName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          treatmentId,
          doctorId,
          preferredDate,
          preferredTime,
          notes: notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Randevu talebi gönderilemedi.');
        return;
      }
      setSuccessCode(data.referenceCode);
      setBookedSlots((prev) => [...prev, preferredTime]);
      setPatientName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch {
      setError('Bağlantı hatası oluştu. Lütfen tekrar deneyin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="randevu" className="border-t border-slate-200 bg-[#F2F7FC] py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-semibold text-[#0B63B6]">Online Randevu</p>
            <h2 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340]">
              Uygun tarih ve hekiminizi hemen seçin
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
              Dolu saat dilimleri anlık olarak kapatılır. Talebiniz kaydedildiğinde size özel bir takip kodu oluşturulur ve kliniğimiz onay için sizi arar.
            </p>
            <div className="mt-8 space-y-3 border-t border-slate-200/80 pt-6 text-sm text-slate-700">
              <div className="flex items-center gap-3">
                <CalendarCheck className="h-4 w-4 shrink-0 text-[#0B63B6]" />
                <span>Çift randevu korumalı anlık saat kontrolü</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#0B63B6]" />
                <span>İlk muayene ortalama 30 dakika sürer</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
            {successCode ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#0B63B6]" />
                <h3 className="font-display mt-4 text-xl font-bold text-[#0C2340]">
                  Randevu talebiniz alındı
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Klinik ekibimiz onay için en kısa sürede sizinle iletişime geçecektir.
                </p>
                <p className="font-mono mt-4 text-lg font-medium tabular-nums text-[#0B63B6]">
                  Takip Kodu: {successCode}
                </p>
                <button
                  type="button"
                  onClick={() => setSuccessCode(null)}
                  className="mt-6 h-10 rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Yeni Randevu Oluştur
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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
                    <label htmlFor="appt-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Adınız Soyadınız *
                    </label>
                    <input
                      id="appt-name"
                      type="text"
                      required
                      maxLength={120}
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Örn. Ayşe Yılmaz"
                      className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="appt-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Telefon Numaranız *
                    </label>
                    <input
                      id="appt-phone"
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="appt-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                      E-posta (isteğe bağlı)
                    </label>
                    <input
                      id="appt-email"
                      type="email"
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ornek@eposta.com"
                      className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="appt-treatment" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Uygulama Seçimi *
                    </label>
                    <select
                      id="appt-treatment"
                      value={treatmentId}
                      onChange={(e) => setTreatmentId(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0B63B6] focus:outline-none"
                    >
                      {treatments.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="appt-doctor" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Hekim Tercihi *
                    </label>
                    <select
                      id="appt-doctor"
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0B63B6] focus:outline-none"
                    >
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="appt-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Tercih Edilen Tarih *
                    </label>
                    <input
                      id="appt-date"
                      type="date"
                      required
                      min={getTodayYmd()}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm tabular-nums text-slate-900 focus:border-[#0B63B6] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Saat Dilimi *
                  </span>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = preferredTime === slot && !isBooked;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setPreferredTime(slot)}
                          className={`h-10 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                            isBooked
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                              : isSelected
                                ? 'border-[#0B63B6] bg-[#0B63B6] text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0B63B6] hover:text-[#0B63B6]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="appt-notes" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Kısa Notunuz (isteğe bağlı)
                  </label>
                  <textarea
                    id="appt-notes"
                    rows={2}
                    maxLength={600}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Şikayetiniz veya iletmek istediğiniz detaylar..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B63B6] focus:outline-none"
                  />
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-12 w-full rounded-lg bg-[#0B63B6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#094F94] disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? 'Kaydediliyor...' : 'Randevu Talebini Gönder'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
