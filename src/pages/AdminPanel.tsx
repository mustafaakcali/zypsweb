import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  Images,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  Shield,
  Stethoscope,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  Appointment,
  AppointmentStatus,
  AuditLogEntry,
  ContactMessage,
  Doctor,
  HeroSlide,
  PanelUserRole,
  PanelUserSummary,
  SeoSettings,
  SiteSettings,
  Treatment,
} from '../types/clinic.ts';
import { ClinicImage } from '../components/ClinicImage.tsx';

interface AdminPanelProps {
  token: string;
  adminEmail: string;
  userRole: PanelUserRole;
  onLogout: () => void;
  onTokenRotated: (newToken: string) => void;
  onSiteContentUpdated: () => void;
  onBackToSite: () => void;
}

type TabId =
  | 'appointments'
  | 'messages'
  | 'slides'
  | 'settings'
  | 'doctors'
  | 'treatments'
  | 'seo'
  | 'users'
  | 'security';

const TABS: { id: TabId; label: string; icon: typeof Calendar; adminOnly?: boolean }[] = [
  { id: 'appointments', label: 'Randevular', icon: Calendar },
  { id: 'messages', label: 'Mesajlar', icon: Mail },
  { id: 'slides', label: 'Ana Ekran (4 Fotoğraf)', icon: Images, adminOnly: true },
  { id: 'settings', label: 'Kurumsal & İletişim', icon: Settings, adminOnly: true },
  { id: 'doctors', label: 'Hekimlerimiz', icon: Stethoscope, adminOnly: true },
  { id: 'treatments', label: 'Uygulamalar', icon: FileCode2, adminOnly: true },
  { id: 'seo', label: 'SEO Ayarları', icon: Search, adminOnly: true },
  { id: 'users', label: 'Kullanıcılar', icon: Users, adminOnly: true },
  { id: 'security', label: 'Güvenlik', icon: Shield, adminOnly: true },
];

export function AdminPanel({
  token,
  adminEmail,
  userRole,
  onLogout,
  onTokenRotated,
  onSiteContentUpdated,
  onBackToSite,
}: AdminPanelProps) {
  const [effectiveRole, setEffectiveRole] = useState<PanelUserRole>(userRole);
  const [activeTab, setActiveTab] = useState<TabId>('appointments');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [savedHeroSlides, setSavedHeroSlides] = useState<HeroSlide[]>([]);
  const [savingSlideId, setSavingSlideId] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [users, setUsers] = useState<PanelUserSummary[]>([]);
  const [seo, setSeo] = useState<SeoSettings | null>(null);
  const [savingSeo, setSavingSeo] = useState(false);
  const [usingEnvOverride, setUsingEnvOverride] = useState(false);

  const isAdmin = effectiveRole === 'admin';
  const visibleTabs = isAdmin ? TABS : TABS.filter((tab) => !tab.adminOnly);

  // New / Edit doctor form state
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    title: 'Uzman Diş Hekimi',
    bio: '',
    photoUrl: '',
  });
  const [editingTreatmentId, setEditingTreatmentId] = useState<string | null>(null);
  const [newTreatment, setNewTreatment] = useState<{
    title: string;
    category: Treatment['category'];
    shortDescription: string;
    details: string;
  }>({
    title: '',
    category: 'Estetik',
    shortDescription: '',
    details: '',
  });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // New user form state
  const [newUser, setNewUser] = useState<{
    name: string;
    email: string;
    password: string;
    role: PanelUserRole;
  }>({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      const serverRole: PanelUserRole = data.userRole === 'user' ? 'user' : 'admin';
      setEffectiveRole(serverRole);
      if (serverRole !== 'admin') {
        setActiveTab((curr) => (curr === 'messages' ? 'messages' : 'appointments'));
      }
      setAppointments(data.appointments || []);
      setMessages(data.contactMessages || []);
      if (serverRole === 'admin') {
        setSettings(data.settings);
        const loadedSlides: HeroSlide[] = data.heroSlides || [];
        setHeroSlides(loadedSlides);
        setSavedHeroSlides(loadedSlides.map((s) => ({ ...s })));
        setDoctors(data.doctors || []);
        setTreatments(data.treatments || []);
        setAuditLogs(data.auditLogs || []);
        setUsers(data.users || []);
        if (data.seo) setSeo(data.seo);
        setUsingEnvOverride(Boolean(data.usingEnvOverride));
      }
    } catch {
      flash('err', 'Yönetim verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setEffectiveRole(userRole);
  }, [userRole]);

  useEffect(() => {
    fetchDashboard();
  }, [token]);

  const handleUploadImage = async (
    file: File,
    onUrlReady: (url: string) => void
  ) => {
    if (file.size > 2 * 1024 * 1024) {
      flash('err', 'Görsel boyutu en fazla 2 MB olabilir.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ dataBase64: reader.result }),
        });
        const data = await res.json();
        if (!res.ok) {
          flash('err', data?.error || 'Görsel yüklenemedi.');
          return;
        }
        onUrlReady(data.url);
        flash('ok', 'Görsel güvenli şekilde yüklendi. Kaydetmeyi unutmayın.');
      } catch {
        flash('err', 'Yükleme sırasında bağlantı hatası oluştu.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        flash('err', 'Ayarlar kaydedilemedi.');
        return;
      }
      onSiteContentUpdated();
      flash('ok', 'Kurumsal ve iletişim ayarları güncellendi.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  const handleSaveSeo = async (e: FormEvent) => {
    e.preventDefault();
    if (!seo) return;
    setSavingSeo(true);
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(seo),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || 'SEO ayarları kaydedilemedi.');
        return;
      }
      if (data.seo) setSeo(data.seo);
      onSiteContentUpdated();
      flash('ok', 'SEO ayarları kaydedildi ve site etiketleri güncellendi.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    } finally {
      setSavingSeo(false);
    }
  };

  const isSlideDirty = (idx: number): boolean => {
    const curr = heroSlides[idx];
    const orig = savedHeroSlides[idx];
    if (!curr || !orig) return false;
    return (
      curr.imageUrl !== orig.imageUrl ||
      curr.kicker !== orig.kicker ||
      curr.title !== orig.title ||
      curr.subtitle !== orig.subtitle ||
      curr.ctaLabel !== orig.ctaLabel
    );
  };

  const handleUpdateSlide = async (idx: number) => {
    const target = heroSlides[idx];
    if (!target) return;
    setSavingSlideId(target.id);
    try {
      const nextPayload = savedHeroSlides.map((s, i) => (i === idx ? { ...target } : { ...s }));
      const res = await fetch('/api/admin/slides', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ heroSlides: nextPayload }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || 'Slayt güncellenemedi.');
        return;
      }
      const updatedSlide = Array.isArray(data?.heroSlides) && data.heroSlides[idx]
        ? data.heroSlides[idx]
        : { ...target };
      setSavedHeroSlides((prev) => prev.map((s, i) => (i === idx ? { ...updatedSlide } : s)));
      setHeroSlides((prev) => prev.map((s, i) => (i === idx ? { ...updatedSlide } : s)));
      onSiteContentUpdated();
      flash('ok', `Fotoğraf ${idx + 1} güncellendi.`);
    } catch {
      flash('err', 'Bağlantı hatası.');
    } finally {
      setSavingSlideId(null);
    }
  };

  const handleCancelSlide = (idx: number) => {
    const orig = savedHeroSlides[idx];
    if (!orig) return;
    setHeroSlides((prev) => prev.map((s, i) => (i === idx ? { ...orig } : s)));
  };

  const handleUpdateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    try {
      const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        flash('err', 'Randevu durumu güncellenemedi.');
        return;
      }
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      flash('ok', `Randevu durumu "${status}" olarak güncellendi.`);
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  const handleMarkMessageRead = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}/read`, {
        method: 'PATCH',
        headers: authHeaders,
      });
      if (res.ok) {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
      }
    } catch {
      flash('err', 'İşlem başarısız.');
    }
  };

  const getDoctorInitials = (name: string) =>
    name
      .replace(/Uzm\.|Dt\.|Dr\.|Prof\.|Doç\./gi, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');

  const resetDoctorForm = () => {
    setEditingDoctorId(null);
    setNewDoctor({
      name: '',
      title: 'Uzman Diş Hekimi',
      bio: '',
      photoUrl: '',
    });
  };

  const handleEditDoctor = (doc: Doctor) => {
    setEditingDoctorId(doc.id);
    setNewDoctor({
      name: doc.name,
      title: doc.title,
      bio: doc.bio || '',
      photoUrl: doc.photoUrl || '',
    });
    window.setTimeout(() => {
      document.getElementById('doctor-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleSaveDoctor = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingDoctorId) {
        const res = await fetch(`/api/admin/doctors/${encodeURIComponent(editingDoctorId)}`, {
          method: 'PUT',
          headers: authHeaders,
          body: JSON.stringify(newDoctor),
        });
        const data = await res.json();
        if (!res.ok) {
          flash('err', data?.error || 'Hekim güncellenemedi.');
          return;
        }
        setDoctors((prev) =>
          prev.map((d) => (d.id === editingDoctorId ? data.doctor : d))
        );
        resetDoctorForm();
        onSiteContentUpdated();
        flash('ok', 'Hekim bilgileri düzenlendi ve kaydedildi.');
        return;
      }

      const res = await fetch('/api/admin/doctors', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(newDoctor),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || 'Hekim eklenemedi.');
        return;
      }
      setDoctors((prev) => [...prev, data.doctor]);
      resetDoctorForm();
      onSiteContentUpdated();
      flash('ok', 'Yeni hekim eklendi.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/doctors/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setDoctors((prev) => prev.filter((d) => d.id !== id));
        if (editingDoctorId === id) {
          resetDoctorForm();
        }
        onSiteContentUpdated();
        flash('ok', 'Hekim silindi.');
      }
    } catch {
      flash('err', 'Silme işlemi başarısız.');
    }
  };

  const resetTreatmentForm = () => {
    setEditingTreatmentId(null);
    setNewTreatment({
      title: '',
      category: 'Estetik',
      shortDescription: '',
      details: '',
    });
  };

  const handleStartEditTreatment = (tr: Treatment) => {
    setEditingTreatmentId(tr.id);
    setNewTreatment({
      title: tr.title,
      category: tr.category,
      shortDescription: tr.shortDescription,
      details: tr.details || '',
    });
  };

  const handleSaveTreatment = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const isEditing = Boolean(editingTreatmentId);
      const endpoint = isEditing
        ? `/api/admin/treatments/${encodeURIComponent(editingTreatmentId as string)}`
        : '/api/admin/treatments';
      const method = isEditing ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: authHeaders,
        body: JSON.stringify({
          title: newTreatment.title,
          category: newTreatment.category,
          shortDescription: newTreatment.shortDescription,
          details: newTreatment.details,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || (isEditing ? 'Uygulama güncellenemedi.' : 'Uygulama eklenemedi.'));
        return;
      }
      if (isEditing) {
        setTreatments((prev) =>
          prev.map((t) => (t.id === editingTreatmentId ? data.treatment : t))
        );
      } else {
        setTreatments((prev) => [...prev, data.treatment]);
      }
      resetTreatmentForm();
      onSiteContentUpdated();
      flash('ok', isEditing ? 'Uygulama bilgileri güncellendi.' : 'Yeni uygulama eklendi.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  const handleDeleteTreatment = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/treatments/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setTreatments((prev) => prev.filter((t) => t.id !== id));
        if (editingTreatmentId === id) {
          resetTreatmentForm();
        }
        onSiteContentUpdated();
        flash('ok', 'Uygulama silindi.');
      }
    } catch {
      flash('err', 'Silme işlemi başarısız.');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || 'Şifre güncellenemedi.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      if (data.token) onTokenRotated(data.token);
      flash('ok', data.message || 'Şifre güncellendi.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          name: newUser.name.trim(),
          email: newUser.email.trim(),
          password: newUser.password,
          role: newUser.role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || 'Kullanıcı oluşturulamadı.');
        return;
      }
      setUsers(data.users || []);
      setNewUser({ name: '', email: '', password: '', role: 'user' });
      flash('ok', 'Yeni kullanıcı hesabı oluşturuldu.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  const handleUpdateUserRole = async (id: string, role: PanelUserRole) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}/role`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || 'Yetki güncellenemedi.');
        return;
      }
      setUsers(data.users || []);
      flash('ok', 'Kullanıcı yetkisi güncellendi ve eski oturumu sonlandırıldı.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        flash('err', data?.error || 'Kullanıcı silinemedi.');
        return;
      }
      setUsers(data.users || []);
      flash('ok', 'Kullanıcı hesabı silindi.');
    } catch {
      flash('err', 'Bağlantı hatası.');
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F2F7FC] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {isAdmin ? 'Yönetim Paneli' : 'Kullanıcı Paneli'} <span aria-hidden="true">·</span>{' '}
              {adminEmail} <span aria-hidden="true">·</span>{' '}
              <span className="font-semibold text-[#0B63B6]">
                {isAdmin ? 'Yönetici' : 'Kullanıcı'}
              </span>
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#0C2340]">
              {isAdmin ? 'Klinik İçerik ve Randevu Yönetimi' : 'Randevu ve Mesaj Takibi'}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Siteye Dön
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0C2340] px-4 text-sm font-semibold text-white hover:bg-[#12335C]"
            >
              <LogOut className="h-4 w-4" />
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`mt-5 rounded-lg border px-4 py-3 text-sm font-medium ${
              notice.type === 'ok'
                ? 'border-[#0B63B6]/30 bg-[#E6F1FB] text-[#0C2340]'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Navigation tabs */}
        <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#0B63B6] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0C2340]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Veriler yükleniyor...
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            {/* Randevular */}
            {activeTab === 'appointments' && (
              <div>
                <h2 className="font-display text-lg font-bold text-[#0C2340]">
                  Online Randevu Talepleri ({appointments.length})
                </h2>
                {appointments.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-500">
                    Henüz kayıtlı randevu talebi bulunmuyor.
                  </p>
                ) : (
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                          <th className="py-3 pr-4">Kod</th>
                          <th className="py-3 pr-4">Hasta</th>
                          <th className="py-3 pr-4">Uygulama & Hekim</th>
                          <th className="py-3 pr-4">Tarih / Saat</th>
                          <th className="py-3 pr-4">Durum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {appointments.map((appt) => (
                          <tr key={appt.id}>
                            <td className="py-3.5 pr-4 font-mono text-xs font-medium tabular-nums text-[#0B63B6]">
                              {appt.referenceCode}
                            </td>
                            <td className="py-3.5 pr-4">
                              <p className="font-medium text-[#0C2340]">{appt.patientName}</p>
                              <p className="text-xs tabular-nums text-slate-500">{appt.phone}</p>
                            </td>
                            <td className="py-3.5 pr-4">
                              <p className="text-slate-800">{appt.treatmentTitle}</p>
                              <p className="text-xs text-slate-500">{appt.doctorName}</p>
                            </td>
                            <td className="py-3.5 pr-4 tabular-nums text-slate-700">
                              {appt.preferredDate} · {appt.preferredTime}
                            </td>
                            <td className="py-3.5 pr-4">
                              <select
                                aria-label={`${appt.patientName} randevu durumu`}
                                value={appt.status}
                                onChange={(e) =>
                                  handleUpdateAppointmentStatus(
                                    appt.id,
                                    e.target.value as AppointmentStatus
                                  )
                                }
                                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#0B63B6] focus:outline-none"
                              >
                                <option value="Beklemede">Beklemede</option>
                                <option value="Onaylandı">Onaylandı</option>
                                <option value="Tamamlandı">Tamamlandı</option>
                                <option value="İptal">İptal</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Mesajlar */}
            {activeTab === 'messages' && (
              <div>
                <h2 className="font-display text-lg font-bold text-[#0C2340]">
                  İletişim Formu Mesajları ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-500">Henüz gelen mesaj yok.</p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl border p-5 ${
                          msg.isRead
                            ? 'border-slate-200 bg-white'
                            : 'border-[#0B63B6]/40 bg-[#F2F7FC]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#0C2340]">{msg.subject}</p>
                            <p className="text-xs text-slate-600">
                              {msg.name} · {msg.email} {msg.phone ? `· ${msg.phone}` : ''}
                            </p>
                          </div>
                          {!msg.isRead && (
                            <button
                              type="button"
                              onClick={() => handleMarkMessageRead(msg.id)}
                              className="rounded-lg border border-[#0B63B6]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B63B6] hover:bg-[#E6F1FB]"
                            >
                              Okundu İşaretle
                            </button>
                          )}
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-700">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Ana Ekran 4 Fotoğraf */}
            {isAdmin && activeTab === 'slides' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0C2340]">
                    Ana Ekran 4 Fotoğraflı Slider
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Ana ekranda sürekli dönen 4 fotoğrafı, başlıklarını ve alt metinlerini buradan güncelleyebilirsiniz. Değişiklik yaptığınız kartın altında Güncelle ve İptal butonları görünür.
                  </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {heroSlides.map((slide, idx) => {
                    const dirty = isSlideDirty(idx);
                    const isSaving = savingSlideId === slide.id;
                    return (
                      <div
                        key={slide.id}
                        className={`space-y-3 rounded-xl border p-4 transition-colors ${
                          dirty
                            ? 'border-[#0B63B6]/50 bg-[#E6F1FB]/40'
                            : 'border-slate-200 bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="aspect-video overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                          <ClinicImage src={slide.imageUrl} alt={slide.title} />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0B63B6]">
                            Fotoğraf {idx + 1} / 4
                          </span>
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Fotoğraf Yükle</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleUploadImage(file, (url) => {
                                    setHeroSlides((prev) =>
                                      prev.map((s, i) => (i === idx ? { ...s, imageUrl: url } : s))
                                    );
                                  });
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>
                        <input
                          type="text"
                          value={slide.kicker}
                          onChange={(e) =>
                            setHeroSlides((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, kicker: e.target.value } : s))
                            )
                          }
                          placeholder="Üst kısa etiket"
                          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                        />
                        <input
                          type="text"
                          value={slide.title}
                          onChange={(e) =>
                            setHeroSlides((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s))
                            )
                          }
                          placeholder="Başlık"
                          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium"
                        />
                        <textarea
                          rows={2}
                          value={slide.subtitle}
                          onChange={(e) =>
                            setHeroSlides((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, subtitle: e.target.value } : s))
                            )
                          }
                          placeholder="Açıklama"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                        {dirty && (
                          <div className="flex items-center justify-end gap-2 border-t border-slate-200/80 pt-3">
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleCancelSlide(idx)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>İptal</span>
                            </button>
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleUpdateSlide(idx)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B63B6] px-4 text-xs font-semibold text-white hover:bg-[#094F94] disabled:opacity-60"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>{isSaving ? 'Güncelleniyor...' : 'Güncelle'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Kurumsal & İletişim Ayarları */}
            {isAdmin && activeTab === 'settings' && settings && (
              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-bold text-[#0C2340]">
                    Kurumsal, İletişim ve WhatsApp Ayarları
                  </h2>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B63B6] px-4 text-sm font-semibold text-white hover:bg-[#094F94]"
                  >
                    <Save className="h-4 w-4" />
                    <span>Değişiklikleri Kaydet</span>
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Klinik Adı</label>
                    <input
                      type="text"
                      value={settings.clinicName}
                      onChange={(e) => setSettings({ ...settings, clinicName: e.target.value })}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Telefon</label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      WhatsApp Numarası (Ülke koduyla, boşluksuz)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                      placeholder="905306468292"
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">E-posta</label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      WhatsApp Hazır Karşılama Mesajı
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappGreeting}
                      onChange={(e) => setSettings({ ...settings, whatsappGreeting: e.target.value })}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Adres</label>
                    <input
                      type="text"
                      value={settings.address}
                      onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Kurumsal Hikaye
                    </label>
                    <textarea
                      rows={3}
                      value={settings.aboutStory}
                      onChange={(e) => setSettings({ ...settings, aboutStory: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Misyon</label>
                    <textarea
                      rows={3}
                      value={settings.mission}
                      onChange={(e) => setSettings({ ...settings, mission: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Vizyon</label>
                    <textarea
                      rows={3}
                      value={settings.vision}
                      onChange={(e) => setSettings({ ...settings, vision: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* Hekimlerimiz */}
            {isAdmin && activeTab === 'doctors' && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0C2340]">
                    Mevcut Hekimler ({doctors.length})
                  </h2>
                  <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200">
                    {doctors.map((doc) => {
                      const isEditing = editingDoctorId === doc.id;
                      return (
                        <div
                          key={doc.id}
                          className={`flex flex-wrap items-center justify-between gap-4 py-4 px-2 rounded-lg transition-colors ${
                            isEditing ? 'bg-[#E6F1FB]/60' : ''
                          }`}
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-[#F2F7FC]">
                              <ClinicImage
                                src={doc.photoUrl}
                                alt={doc.name}
                                initials={getDoctorInitials(doc.name)}
                                className="h-full w-full object-cover object-top"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0C2340] truncate">{doc.name}</p>
                              <p className="text-xs text-slate-600">{doc.title}</p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditDoctor(doc)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0B63B6]/30 bg-white px-3 text-xs font-semibold text-[#0B63B6] hover:bg-[#E6F1FB]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Düzenle</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDoctor(doc.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Sil</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <form
                  id="doctor-form"
                  onSubmit={handleSaveDoctor}
                  className="space-y-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#0C2340]">
                      {editingDoctorId ? 'Hekim Bilgilerini Düzenle' : 'Yeni Hekim Ekle'}
                    </h3>
                    {editingDoctorId && (
                      <button
                        type="button"
                        onClick={resetDoctorForm}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>İptal</span>
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      placeholder="Ad Soyad (Örn. Dt. Selin Aras)"
                      value={newDoctor.name}
                      onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Unvan"
                      value={newDoctor.title}
                      onChange={(e) => setNewDoctor({ ...newDoctor, title: e.target.value })}
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Kısa biyografi"
                    value={newDoctor.bio}
                    onChange={(e) => setNewDoctor({ ...newDoctor, bio: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    {newDoctor.photoUrl && (
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <ClinicImage
                          src={newDoctor.photoUrl}
                          alt={newDoctor.name || 'Hekim fotoğrafı'}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    )}
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Upload className="h-4 w-4" />
                      <span>
                        {newDoctor.photoUrl ? 'Fotoğrafı Değiştir' : 'Hekim Fotoğrafı Yükle'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUploadImage(file, (url) =>
                              setNewDoctor((prev) => ({ ...prev, photoUrl: url }))
                            );
                          }
                        }}
                      />
                    </label>
                    <button
                      type="submit"
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B63B6] px-5 text-sm font-semibold text-white hover:bg-[#094F94]"
                    >
                      {editingDoctorId ? (
                        <>
                          <Save className="h-4 w-4" />
                          <span>Düzenle ve Kaydet</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          <span>Hekimi Ekle</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Uygulamalar */}
            {isAdmin && activeTab === 'treatments' && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0C2340]">
                    Mevcut Uygulamalar ({treatments.length})
                  </h2>
                  <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200">
                    {treatments.map((tr) => {
                      const isEditing = editingTreatmentId === tr.id;
                      return (
                        <div
                          key={tr.id}
                          className={`flex flex-wrap items-center justify-between gap-4 py-4 ${
                            isEditing ? 'rounded-lg bg-[#E6F1FB]/60 px-3' : ''
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-[#0C2340]">{tr.title}</p>
                            <p className="text-xs text-slate-600">{tr.category}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleStartEditTreatment(tr)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0B63B6]/30 bg-white px-3 text-xs font-semibold text-[#0B63B6] hover:bg-[#E6F1FB]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Düzenle</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTreatment(tr.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Sil</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <form
                  onSubmit={handleSaveTreatment}
                  className="space-y-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#0C2340]">
                      {editingTreatmentId ? 'Uygulamayı Düzenle' : 'Yeni Uygulama Ekle'}
                    </h3>
                    {editingTreatmentId && (
                      <button
                        type="button"
                        onClick={resetTreatmentForm}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>İptal</span>
                      </button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      placeholder="Uygulama Adı"
                      value={newTreatment.title}
                      onChange={(e) => setNewTreatment({ ...newTreatment, title: e.target.value })}
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <select
                      value={newTreatment.category}
                      onChange={(e) =>
                        setNewTreatment({
                          ...newTreatment,
                          category: e.target.value as Treatment['category'],
                        })
                      }
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="Estetik">Estetik</option>
                      <option value="Cerrahi">Cerrahi</option>
                      <option value="Ortodonti">Ortodonti</option>
                      <option value="Koruyucu">Koruyucu</option>
                    </select>
                  </div>
                  <input
                    required
                    type="text"
                    placeholder="Kısa açıklama"
                    value={newTreatment.shortDescription}
                    onChange={(e) =>
                      setNewTreatment({ ...newTreatment, shortDescription: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Detaylı bilgi"
                    value={newTreatment.details}
                    onChange={(e) => setNewTreatment({ ...newTreatment, details: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B63B6] px-5 text-sm font-semibold text-white hover:bg-[#094F94]"
                  >
                    {editingTreatmentId ? (
                      <>
                        <Save className="h-4 w-4" />
                        <span>Düzenle ve Kaydet</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>Uygulamayı Ekle</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* SEO Ayarları */}
            {isAdmin && activeTab === 'seo' && seo && (() => {
              const titleLen = seo.metaTitle.trim().length;
              const descLen = seo.metaDescription.trim().length;
              const titleOk = titleLen >= 30 && titleLen <= 60;
              const descOk = descLen >= 120 && descLen <= 160;
              const previewUrl = (seo.canonicalUrl || window.location.origin).replace(/\/+$/, '');
              const keywordCount = seo.keywords
                .split(',')
                .map((k) => k.trim())
                .filter(Boolean).length;
              const checklist = [
                {
                  ok: titleOk,
                  label: `SEO başlığı uygun uzunlukta (${titleLen} / 30–60 karakter)`,
                },
                {
                  ok: descOk,
                  label: `Meta açıklaması uygun uzunlukta (${descLen} / 120–160 karakter)`,
                },
                {
                  ok: keywordCount >= 3,
                  label: `En az 3 odak anahtar kelime girildi (${keywordCount})`,
                },
                {
                  ok: Boolean(settings?.phone && settings?.address),
                  label: 'Yerel SEO için klinik telefon ve adres bilgileri dolu',
                },
                {
                  ok: seo.allowIndexing,
                  label: 'Google arama motoru indeksleme izni açık',
                },
                {
                  ok: Boolean(seo.googleVerification.trim()),
                  label: 'Google Search Console doğrulama kodu eklendi',
                },
              ];

              return (
                <form onSubmit={handleSaveSeo} className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#0C2340]">
                        SEO ve Google Görünürlük Ayarları
                      </h2>
                      <p className="mt-1 text-xs text-slate-600">
                        Arama sonuçlarında görünecek başlık, açıklama, yerel SEO bilgisi ve Google doğrulama kodunu buradan yönetebilirsiniz.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={savingSeo}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B63B6] px-4 text-sm font-semibold text-white hover:bg-[#094F94] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      <span>{savingSeo ? 'Kaydediliyor...' : 'SEO Ayarlarını Kaydet'}</span>
                    </button>
                  </div>

                  {/* Canlı Google Arama Önizlemesi */}
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Google Arama Önizlemesi
                    </p>
                    <div className="mt-3 max-w-2xl space-y-1 rounded-lg border border-slate-200 bg-white p-4">
                      <p className="truncate text-xs text-slate-500">{previewUrl}</p>
                      <p className="truncate text-lg font-medium leading-snug text-[#1a0dab]">
                        {seo.metaTitle || settings?.clinicName || 'Site Başlığı'}
                      </p>
                      <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
                        {seo.metaDescription || 'Arama sonuçlarında görünecek kısa açıklama metni.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <label className="text-xs font-medium text-slate-600">
                          SEO Başlığı (Meta Title)
                        </label>
                        <span
                          className={`text-xs font-medium tabular-nums ${
                            titleOk ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {titleLen} karakter (önerilen: 30–60)
                        </span>
                      </div>
                      <input
                        required
                        type="text"
                        maxLength={100}
                        value={seo.metaTitle}
                        onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
                        placeholder="Örn: Özel Ziyapaşa Diş Polikliniği | Adana Diş Hekimi"
                        className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <label className="text-xs font-medium text-slate-600">
                          Meta Açıklaması (Meta Description)
                        </label>
                        <span
                          className={`text-xs font-medium tabular-nums ${
                            descOk ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {descLen} karakter (önerilen: 120–160)
                        </span>
                      </div>
                      <textarea
                        required
                        rows={3}
                        maxLength={240}
                        value={seo.metaDescription}
                        onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
                        placeholder="Kliniğinizi ve sunduğunuz başlıca tedavileri özetleyen 1-2 cümle."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Odak Anahtar Kelimeler (virgülle ayırın)
                      </label>
                      <input
                        type="text"
                        maxLength={400}
                        value={seo.keywords}
                        onChange={(e) => setSeo({ ...seo, keywords: e.target.value })}
                        placeholder="adana diş kliniği, seyhan diş hekimi, implant adana, zirkonyum"
                        className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Hizmet Bölgesi (Yerel SEO)
                      </label>
                      <input
                        type="text"
                        maxLength={100}
                        value={seo.localArea}
                        onChange={(e) => setSeo({ ...seo, localArea: e.target.value })}
                        placeholder="Seyhan, Adana"
                        className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Site Adresi (Canonical URL - isteğe bağlı)
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        maxLength={300}
                        value={seo.canonicalUrl}
                        onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
                        placeholder="https://ziyapasadis.com"
                        className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Google Search Console Doğrulama Kodu (content değeri)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        maxLength={128}
                        value={seo.googleVerification}
                        onChange={(e) => setSeo({ ...seo, googleVerification: e.target.value })}
                        placeholder="Örn: abc123XYZ_google_verification_token"
                        className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Sosyal Medya Paylaşım Görseli (WhatsApp / Facebook / X)
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        {seo.ogImageUrl && (
                          <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <ClinicImage src={seo.ogImageUrl} alt="Sosyal medya paylaşım görseli" />
                          </div>
                        )}
                        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                          <Upload className="h-4 w-4" />
                          <span>{seo.ogImageUrl ? 'Görseli Değiştir' : 'Görsel Yükle'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleUploadImage(file, (url) =>
                                  setSeo((prev) => (prev ? { ...prev, ogImageUrl: url } : prev))
                                );
                              }
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {seo.ogImageUrl && (
                          <button
                            type="button"
                            onClick={() => setSeo({ ...seo, ogImageUrl: '' })}
                            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Kaldır</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3">
                        <input
                          type="checkbox"
                          checked={seo.allowIndexing}
                          onChange={(e) => setSeo({ ...seo, allowIndexing: e.target.checked })}
                          className="h-4 w-4 rounded border-slate-300 accent-[#0B63B6]"
                        />
                        <span className="text-sm font-medium text-[#0C2340]">
                          Google ve diğer arama motorlarının siteyi indekslemesine izin ver
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Kontrol Listesi ve Hazır Teknik SEO Dosyaları */}
                  <div className="grid gap-5 border-t border-slate-200 pt-6 md:grid-cols-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#0C2340]">
                        SEO Kontrol Listesi
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {checklist.map((item) => (
                          <li key={item.label} className="flex items-start gap-2 text-xs text-slate-700">
                            {item.ok ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            ) : (
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            )}
                            <span>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-display text-sm font-bold text-[#0C2340]">
                        Hazır Teknik SEO Bağlantıları
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">
                        Site haritasını Google Search Console hesabınıza göndererek sayfalarınızın daha hızlı taranmasını sağlayabilirsiniz.
                      </p>
                      <div className="mt-3 flex flex-col gap-2">
                        <a
                          href="/sitemap.xml"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-between rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-semibold text-[#0B63B6] hover:bg-[#E6F1FB]"
                        >
                          <span className="font-mono">/sitemap.xml</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href="/robots.txt"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-between rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-semibold text-[#0B63B6] hover:bg-[#E6F1FB]"
                        >
                          <span className="font-mono">/robots.txt</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </form>
              );
            })()}

            {/* Kullanıcılar (Yalnızca Yönetici) */}
            {isAdmin && activeTab === 'users' && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0C2340]">
                    Panel Kullanıcıları ({users.length})
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    <strong>Yönetici</strong> yetkisi tüm sayfalara ve ayarlara erişebilir.{' '}
                    <strong>Kullanıcı</strong> yetkisiyle giriş yapan hesaplar yalnızca{' '}
                    <strong>Randevular</strong> ve <strong>Mesajlar</strong> bölümlerini görür.
                  </p>
                  <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200">
                    {users.map((u) => {
                      const isSelf = u.email.toLowerCase() === adminEmail.toLowerCase();
                      const locked = Boolean(u.isPrimary || u.isEnvManaged || isSelf);
                      return (
                        <div
                          key={u.id}
                          className="flex flex-wrap items-center justify-between gap-4 py-4"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0C2340]">
                              {u.name}
                              {isSelf && (
                                <span className="ml-2 text-xs font-medium text-slate-500">
                                  (Aktif hesap)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-600">{u.email}</p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {locked ? (
                              <span className="text-xs font-semibold text-[#0B63B6]">
                                {u.role === 'admin' ? 'Yönetici' : 'Kullanıcı'}
                                {u.isEnvManaged ? ' · Ana Hesap' : ''}
                              </span>
                            ) : (
                              <>
                                <select
                                  aria-label={`${u.email} yetkisi`}
                                  value={u.role}
                                  onChange={(e) =>
                                    handleUpdateUserRole(u.id, e.target.value as PanelUserRole)
                                  }
                                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#0B63B6] focus:outline-none"
                                >
                                  <option value="user">Kullanıcı</option>
                                  <option value="admin">Yönetici</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Sil</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <form
                  onSubmit={handleCreateUser}
                  className="space-y-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#0C2340]">
                    Yeni Kullanıcı Aç
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      maxLength={100}
                      placeholder="Ad Soyad"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <input
                      required
                      type="email"
                      dir="ltr"
                      maxLength={160}
                      placeholder="E-posta adresi"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <input
                      required
                      type="password"
                      dir="ltr"
                      autoComplete="new-password"
                      maxLength={128}
                      placeholder="Şifre"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <select
                      aria-label="Kullanıcı yetkisi"
                      value={newUser.role}
                      onChange={(e) =>
                        setNewUser({ ...newUser, role: e.target.value as PanelUserRole })
                      }
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-[#0B63B6] focus:outline-none"
                    >
                      <option value="user">Kullanıcı (Sadece Randevular ve Mesajlar)</option>
                      <option value="admin">Yönetici (Tam Yetki)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B63B6] px-5 text-sm font-semibold text-white hover:bg-[#094F94]"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Kullanıcı Oluştur</span>
                  </button>
                </form>
              </div>
            )}

            {/* Güvenlik */}
            {isAdmin && activeTab === 'security' && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0C2340]">
                    Yönetici Şifre ve Güvenlik Günlüğü
                  </h2>
                  {usingEnvOverride ? (
                    <p className="mt-3 rounded-lg border border-slate-200 bg-[#F2F7FC] px-4 py-3 text-sm text-slate-700">
                      Yönetici bilgileri sunucu ortam değişkenlerinden yönetiliyor. Şifre değişikliği için barındırma ayarlarını güncelleyin.
                    </p>
                  ) : (
                    <form onSubmit={handleChangePassword} className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
                      <input
                        type="password"
                        required
                        placeholder="Mevcut Şifre"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                      />
                      <input
                        type="password"
                        required
                        placeholder="Yeni Şifre (10+ krk)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                      />
                      <button
                        type="submit"
                        className="h-10 rounded-lg bg-[#0B63B6] px-4 text-sm font-semibold text-white hover:bg-[#094F94] sm:col-span-2 sm:w-fit"
                      >
                        Şifreyi Güncelle
                      </button>
                    </form>
                  )}
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h3 className="font-display text-base font-bold text-[#0C2340]">
                    Son Güvenlik ve İşlem Kayıtları
                  </h3>
                  {auditLogs.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">Henüz kayıt bulunmuyor.</p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 font-semibold text-slate-500">
                            <th className="py-2 pr-4">Tarih</th>
                            <th className="py-2 pr-4">İşlem</th>
                            <th className="py-2 pr-4">Kullanıcı</th>
                            <th className="py-2 pr-4">Detay</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {auditLogs.slice(0, 25).map((log) => (
                            <tr key={log.id}>
                              <td className="py-2 pr-4 tabular-nums text-slate-500">
                                {new Date(log.createdAt).toLocaleString('tr-TR')}
                              </td>
                              <td className="py-2 pr-4 font-mono font-medium text-[#0B63B6]">
                                {log.action}
                              </td>
                              <td className="py-2 pr-4 text-slate-700">{log.actor}</td>
                              <td className="py-2 pr-4 text-slate-600">{log.detail}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
