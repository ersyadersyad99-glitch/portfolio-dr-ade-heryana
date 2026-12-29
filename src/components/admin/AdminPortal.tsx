import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Cloud,
  Feather,
  FileUp,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import {
  adminLogin,
  AdminSession,
  setStoredToken,
  uploadMediaFile,
  verifyAdminSession,
} from '../../services/cmsApi';
import {
  OngoingActivity,
  OpinionArticle,
  PublicationCategoryKey,
  PublicationItem,
} from '../../types/portfolio';
import { AdminAnalyticsPanel } from './AdminAnalyticsPanel';

type AdminTab = 'analytics' | 'activities' | 'publications' | 'opinions';

export const AdminPortal: React.FC = () => {
  const {
    publications,
    opinions,
    activities,
    upsertPublication,
    removePublication,
    upsertOpinion,
    removeOpinion,
    upsertActivity,
    removeActivity,
  } = useContent();

  const [session, setSession] = useState<AdminSession | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [toast, setToast] = useState<string | null>(null);

  // Login Form
  const [email, setEmail] = useState('heryana@esaunggul.ac.id');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Activity Form
  const [actTitle, setActTitle] = useState('');
  const [actCategory, setActCategory] = useState('Penelitian');
  const [actPeriod, setActPeriod] = useState('2026');
  const [actPartner, setActPartner] = useState('Universitas Esa Unggul');
  const [actDesc, setActDesc] = useState('');
  const [actStatus, setActStatus] = useState('Aktif Berjalan');
  const [actPhotoUrl, setActPhotoUrl] = useState('');
  const [actFeatured, setActFeatured] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Publication Form
  const [pubTitle, setPubTitle] = useState('');
  const [pubCategory, setPubCategory] = useState<Exclude<PublicationCategoryKey, 'all'>>('journal');
  const [pubYear, setPubYear] = useState(String(new Date().getFullYear()));
  const [pubPublisher, setPubPublisher] = useState('');
  const [pubAuthors, setPubAuthors] = useState('Dr. Ade Heryana, S.St, M.KM');
  const [pubDoi, setPubDoi] = useState('');
  const [pubExternalUrl, setPubExternalUrl] = useState('');
  const [pubAbstract, setPubAbstract] = useState('');
  const [pubKeywords, setPubKeywords] = useState('Kesehatan Masyarakat, Big Data');
  const [pubPdfUrl, setPubPdfUrl] = useState('');
  const [pubPdfFilename, setPubPdfFilename] = useState('');
  const [pubFileSize, setPubFileSize] = useState('PDF');
  const [pubFeatured, setPubFeatured] = useState(true);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  // Opinion Form
  const [opTitle, setOpTitle] = useState('');
  const [opSubtitle, setOpSubtitle] = useState('');
  const [opCategory, setOpCategory] = useState('Kebijakan Kesehatan');
  const [opReadingTime, setOpReadingTime] = useState('5 menit baca');
  const [opBody, setOpBody] = useState('');
  const [opTakeaways, setOpTakeaways] = useState('');

  useEffect(() => {
    verifyAdminSession()
      .then((res) => setSession(res))
      .finally(() => setCheckingAuth(false));
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminLogin(email, password);
      setSession(res);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    setSession(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadMediaFile(file, 'activities');
      setActPhotoUrl(uploaded.url);
      notify(
        uploaded.isLocalPreview
          ? 'Foto dimuat (mode preview lokal — bind Cloudflare D1 untuk simpan permanen).'
          : 'Foto kegiatan berhasil dikompresi & disimpan permanen ke Cloudflare D1!'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengunggah foto kegiatan.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    try {
      const uploaded = await uploadMediaFile(file, 'pdfs');
      setPubPdfUrl(uploaded.url);
      setPubPdfFilename(uploaded.filename);
      setPubFileSize(uploaded.fileSize);
      notify(
        uploaded.isLocalPreview
          ? `PDF "${uploaded.filename}" siap (mode preview lokal).`
          : `PDF "${uploaded.filename}" berhasil disimpan permanen ke Cloudflare D1!`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengunggah file PDF.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim()) return;
    const item: OngoingActivity = {
      id: `act-${Date.now()}`,
      title: { id: actTitle.trim(), en: actTitle.trim() },
      category: { id: actCategory.trim(), en: actCategory.trim() },
      period: { id: actPeriod.trim(), en: actPeriod.trim() },
      partner: { id: actPartner.trim(), en: actPartner.trim() },
      description: { id: actDesc.trim(), en: actDesc.trim() },
      statusNote: { id: actStatus.trim(), en: actStatus.trim() },
      photoUrl: actPhotoUrl || undefined,
      featured: actFeatured,
    };
    const mode = await upsertActivity(item);
    setActTitle('');
    setActDesc('');
    setActPhotoUrl('');
    notify(
      mode === 'd1'
        ? 'Kegiatan & foto tersimpan live ke Cloudflare D1 dan langsung tampil di website utama!'
        : 'Kegiatan ditambahkan dan langsung tampil di website utama (mode preview lokal).'
    );
  };

  const handleSavePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle.trim()) return;
    const kwList = pubKeywords
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const item: PublicationItem = {
      id: `pub-${Date.now()}`,
      title: { id: pubTitle.trim(), en: pubTitle.trim() },
      categoryKey: pubCategory,
      year: Number(pubYear) || new Date().getFullYear(),
      publisher: {
        id: pubPublisher.trim() || 'Publikasi Ilmiah',
        en: pubPublisher.trim() || 'Academic Publication',
      },
      authors: pubAuthors.trim() || 'Dr. Ade Heryana, S.St, M.KM',
      doiOrIsbn: pubDoi.trim() || `PUBLIKASI · ${pubYear}`,
      abstract: { id: pubAbstract.trim(), en: pubAbstract.trim() },
      keywords: { id: kwList, en: kwList },
      pages: { id: 'Naskah Lengkap', en: 'Full Text' },
      fileSize: pubFileSize,
      pdfPath: pubPdfUrl,
      pdfFilename: pubPdfFilename || `Heryana_${pubYear}_Karya_Ilmiah.pdf`,
      externalUrl: pubExternalUrl.trim() || undefined,
      featured: pubFeatured,
      source: 'curated',
    };
    const mode = await upsertPublication(item);
    setPubTitle('');
    setPubPublisher('');
    setPubDoi('');
    setPubExternalUrl('');
    setPubAbstract('');
    setPubPdfUrl('');
    setPubPdfFilename('');
    notify(
      mode === 'd1'
        ? 'Publikasi & PDF tersimpan live ke Cloudflare D1 dan langsung tampil di halaman Karya!'
        : 'Publikasi ditambahkan dan langsung tampil di halaman Karya (mode preview lokal).'
    );
  };

  const handleSaveOpinion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opTitle.trim() || !opBody.trim()) return;
    const paragraphs = opBody
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const takeaways = opTakeaways
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);
    const dateLabel = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const item: OpinionArticle = {
      id: `op-${Date.now()}`,
      title: { id: opTitle.trim(), en: opTitle.trim() },
      subtitle: { id: opSubtitle.trim(), en: opSubtitle.trim() },
      category: { id: opCategory.trim(), en: opCategory.trim() },
      date: { id: dateLabel, en: dateLabel },
      readingTime: { id: opReadingTime.trim(), en: opReadingTime.trim() },
      excerpt: { id: paragraphs[0] || opSubtitle.trim(), en: paragraphs[0] || opSubtitle.trim() },
      paragraphs: { id: paragraphs, en: paragraphs },
      keyTakeaways: {
        id: takeaways.length > 0 ? takeaways : [opSubtitle.trim() || opTitle.trim()],
        en: takeaways.length > 0 ? takeaways : [opSubtitle.trim() || opTitle.trim()],
      },
    };
    const mode = await upsertOpinion(item);
    setOpTitle('');
    setOpSubtitle('');
    setOpBody('');
    setOpTakeaways('');
    notify(
      mode === 'd1'
        ? 'Artikel Opini tersimpan live ke Cloudflare D1!'
        : 'Artikel Opini ditambahkan dan langsung tampil di website utama (mode preview lokal).'
    );
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] text-sm text-[#57534E]">
        Memeriksa sesi admin...
      </div>
    );
  }

  // LOGIN SCREEN
  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FBF9F5] px-5 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E7E2D8] bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#0B1F2A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Website
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-2.5 py-0.5 text-[11px] font-semibold text-[#0B1F2A]">
              <Lock className="h-3 w-3 text-[#B89552]" />
              Portal Admin
            </span>
          </div>

          <h1 className="font-editorial text-3xl font-semibold text-[#0B1F2A]">
            Portal Manajemen Konten
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
            Dr. Ade Heryana, S.St, M.KM — Kelola publikasi PDF, foto kegiatan, artikel opini, dan
            analisis pengunjung secara mandiri.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#141413]">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-2.5 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#141413]"
              >
                Kata Sandi
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi admin"
                className="mt-1.5 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-2.5 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>

            {loginError && <p className="text-xs font-medium text-red-600">{loginError}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-lg bg-[#0B1F2A] py-3 text-sm font-semibold text-[#FBF9F5] transition-colors hover:bg-[#133142] disabled:opacity-60"
            >
              {loggingIn ? 'Memverifikasi...' : 'Masuk ke Portal Admin'}
            </button>
          </form>

          <p className="mt-6 border-t border-[#E7E2D8] pt-4 text-[11px] leading-relaxed text-[#57534E]">
            Kredensial default staging: <code className="font-mono">heryana@esaunggul.ac.id</code>{' '}
            / <code className="font-mono">AdeHeryana2026!</code> (ubah melalui Cloudflare Secrets:{' '}
            <code className="font-mono">ADMIN_PASSWORD</code>).
          </p>
        </div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'analytics', label: 'Grafik Pengunjung', icon: <BarChart3 className="h-4 w-4" /> },
    {
      id: 'activities',
      label: 'Kegiatan & Foto',
      icon: <Calendar className="h-4 w-4" />,
      count: activities.length,
    },
    {
      id: 'publications',
      label: 'Publikasi & PDF',
      icon: <BookOpen className="h-4 w-4" />,
      count: publications.length,
    },
    {
      id: 'opinions',
      label: 'Opini & Artikel',
      icon: <Feather className="h-4 w-4" />,
      count: opinions.length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#141413]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7E2D8] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-xl font-semibold text-[#0B1F2A]">
              Portal Admin
            </span>
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex ${
                session.d1Connected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-[#B89552]/40 bg-[#F6EFE2] text-[#0B1F2A]'
              }`}
            >
              <Cloud className="h-3 w-3" />
              {session.d1Connected
                ? session.r2Connected
                  ? 'Cloudflare D1 + R2 Aktif'
                  : 'Cloudflare D1 Aktif (Gratis)'
                : 'Mode Preview (Bind D1 untuk Live)'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#0B1F2A] hover:border-[#B89552]"
            >
              Lihat Website Utama
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#57534E] hover:border-red-300 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-[#E7E2D8] pb-4">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'bg-[#0B1F2A] text-[#FBF9F5]'
                    : 'border border-[#E7E2D8] bg-white text-[#57534E] hover:border-[#B89552] hover:text-[#141413]'
                }`}
              >
                <span className={active ? 'text-[#B89552]' : 'text-[#57534E]'}>{tab.icon}</span>
                {tab.label}
                {typeof tab.count === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      active ? 'bg-white/15 text-[#FBF9F5]' : 'bg-[#FBF9F5] text-[#57534E]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ANALYTICS */}
        {activeTab === 'analytics' && <AdminAnalyticsPanel />}

        {/* TAB 2: ACTIVITIES & PHOTO UPLOAD */}
        {activeTab === 'activities' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveActivity}
              className="space-y-4 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Tambah Kegiatan & Foto
              </h2>

              <div>
                <label className="block text-xs font-semibold">Judul Kegiatan *</label>
                <input
                  required
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  placeholder="Contoh: Seminar Nasional Kebijakan Kesehatan 2026"
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Kategori</label>
                  <input
                    value={actCategory}
                    onChange={(e) => setActCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Periode</label>
                  <input
                    value={actPeriod}
                    onChange={(e) => setActPeriod(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Mitra / Institusi</label>
                <input
                  value={actPartner}
                  onChange={(e) => setActPartner(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Deskripsi Kegiatan *</label>
                <textarea
                  required
                  rows={3}
                  value={actDesc}
                  onChange={(e) => setActDesc(e.target.value)}
                  placeholder="Ringkasan kegiatan, peran, dan dampaknya..."
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Status Singkat</label>
                <input
                  value={actStatus}
                  onChange={(e) => setActStatus(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-xs font-semibold">
                  Upload Foto Kegiatan (JPG / PNG / WebP)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#B89552]/60 bg-[#FBF9F5] px-4 py-4 text-xs font-semibold text-[#0B1F2A] hover:bg-[#F6EFE2]/60">
                  <ImageIcon className="h-4 w-4 text-[#B89552]" />
                  <span>{uploadingPhoto ? 'Mengunggah foto...' : 'Pilih Foto Dokumentasi'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {actPhotoUrl && (
                  <div className="mt-2.5 overflow-hidden rounded-lg border border-[#E7E2D8]">
                    <img
                      src={actPhotoUrl}
                      alt="Pratinjau foto kegiatan"
                      className="h-36 w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#57534E]">
                <input
                  type="checkbox"
                  checked={actFeatured}
                  onChange={(e) => setActFeatured(e.target.checked)}
                  className="accent-[#0B1F2A]"
                />
                Tampilkan di Sorotan Beranda (Home)
              </label>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#133142]"
              >
                <Plus className="h-4 w-4 text-[#B89552]" />
                Publikasikan Kegiatan
              </button>
            </form>

            {/* Existing Activities List */}
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Daftar Kegiatan Aktif ({activities.length})
              </h3>
              {activities.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E2D8] bg-white p-5"
                >
                  <div className="flex gap-4">
                    {item.photoUrl && (
                      <img
                        src={item.photoUrl}
                        alt={item.title.id}
                        className="h-16 w-20 shrink-0 rounded-lg border border-[#E7E2D8] object-cover"
                      />
                    )}
                    <div>
                      <span className="text-[11px] font-semibold text-[#B89552]">
                        {item.category.id} · {item.period.id}
                      </span>
                      <h4 className="font-editorial text-lg font-semibold text-[#141413]">
                        {item.title.id}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">
                        {item.description.id}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeActivity(item.id)}
                    aria-label="Hapus kegiatan"
                    className="rounded-lg p-2 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PUBLICATIONS & PDF UPLOAD */}
        {activeTab === 'publications' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSavePublication}
              className="space-y-4 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Upload Karya Ilmiah & PDF
              </h2>

              <div>
                <label className="block text-xs font-semibold">Judul Karya Ilmiah *</label>
                <input
                  required
                  value={pubTitle}
                  onChange={(e) => setPubTitle(e.target.value)}
                  placeholder="Contoh: Penerapan Analisis Big Data Kesehatan Reproduksi"
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Kategori</label>
                  <select
                    value={pubCategory}
                    onChange={(e) =>
                      setPubCategory(e.target.value as Exclude<PublicationCategoryKey, 'all'>)
                    }
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  >
                    <option value="journal">Jurnal / Makalah</option>
                    <option value="book">Buku / Book Chapter</option>
                    <option value="module">Modul / e-Book</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Tahun</label>
                  <input
                    type="number"
                    value={pubYear}
                    onChange={(e) => setPubYear(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Jurnal / Penerbit / Institusi *</label>
                <input
                  required
                  value={pubPublisher}
                  onChange={(e) => setPubPublisher(e.target.value)}
                  placeholder="Contoh: S2 Kesehatan Reproduksi Universitas Trisakti"
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Penulis</label>
                  <input
                    value={pubAuthors}
                    onChange={(e) => setPubAuthors(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">DOI / ISBN</label>
                  <input
                    value={pubDoi}
                    onChange={(e) => setPubDoi(e.target.value)}
                    placeholder="DOI / ISBN (opsional)"
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Link ResearchGate / DOI (Opsional)
                </label>
                <input
                  type="url"
                  value={pubExternalUrl}
                  onChange={(e) => setPubExternalUrl(e.target.value)}
                  placeholder="https://www.researchgate.net/publication/..."
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Abstrak Singkat *</label>
                <textarea
                  required
                  rows={3}
                  value={pubAbstract}
                  onChange={(e) => setPubAbstract(e.target.value)}
                  placeholder="Ringkasan temuan atau isi karya ilmiah..."
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Kata Kunci (pisah koma)</label>
                <input
                  value={pubKeywords}
                  onChange={(e) => setPubKeywords(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              {/* PDF Upload */}
              <div>
                <label className="block text-xs font-semibold">
                  Upload File PDF (Maks. 1,4 MB di D1 Gratis — atau tempel link di atas)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#B89552]/60 bg-[#FBF9F5] px-4 py-4 text-xs font-semibold text-[#0B1F2A] hover:bg-[#F6EFE2]/60">
                  <FileUp className="h-4 w-4 text-[#B89552]" />
                  <span>
                    {uploadingPdf
                      ? 'Mengunggah PDF...'
                      : pubPdfFilename
                        ? `PDF siap: ${pubPdfFilename} (${pubFileSize})`
                        : 'Pilih File PDF Karya Ilmiah'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handlePdfUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#57534E]">
                <input
                  type="checkbox"
                  checked={pubFeatured}
                  onChange={(e) => setPubFeatured(e.target.checked)}
                  className="accent-[#0B1F2A]"
                />
                Tampilkan di Publikasi Terbaru Beranda
              </label>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#133142]"
              >
                <Plus className="h-4 w-4 text-[#B89552]" />
                Simpan & Publikasikan Karya
              </button>
            </form>

            {/* Existing Publications */}
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Daftar Karya Ilmiah Terkurasi ({publications.length})
              </h3>
              {publications.map((pub) => (
                <div
                  key={pub.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E2D8] bg-white p-5"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#B89552]">
                      {pub.categoryKey.toUpperCase()} · {pub.year} · {pub.fileSize}
                    </span>
                    <h4 className="font-editorial text-lg font-semibold text-[#141413]">
                      {pub.title.id}
                    </h4>
                    <p className="mt-1 text-xs text-[#57534E]">{pub.publisher.id}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removePublication(pub.id)}
                    aria-label="Hapus publikasi"
                    className="rounded-lg p-2 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: OPINIONS & ESSAYS */}
        {activeTab === 'opinions' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveOpinion}
              className="space-y-4 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Tulis Artikel Opini & Esai
              </h2>

              <div>
                <label className="block text-xs font-semibold">Judul Artikel *</label>
                <input
                  required
                  value={opTitle}
                  onChange={(e) => setOpTitle(e.target.value)}
                  placeholder="Judul esai atau opini kebijakan..."
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Subjudul Singkat</label>
                <input
                  value={opSubtitle}
                  onChange={(e) => setOpSubtitle(e.target.value)}
                  placeholder="Ringkasan satu kalimat di bawah judul..."
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Topik</label>
                  <input
                    value={opCategory}
                    onChange={(e) => setOpCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Estimasi Baca</label>
                  <input
                    value={opReadingTime}
                    onChange={(e) => setOpReadingTime(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Isi Artikel * (pisahkan paragraf dengan baris kosong)
                </label>
                <textarea
                  required
                  rows={6}
                  value={opBody}
                  onChange={(e) => setOpBody(e.target.value)}
                  placeholder="Tuliskan gagasan lengkap Anda di sini..."
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Poin Kunci (satu poin per baris, opsional)
                </label>
                <textarea
                  rows={3}
                  value={opTakeaways}
                  onChange={(e) => setOpTakeaways(e.target.value)}
                  placeholder="- Poin penting pertama&#10;- Poin penting kedua"
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#133142]"
              >
                <Plus className="h-4 w-4 text-[#B89552]" />
                Terbitkan Artikel Opini
              </button>
            </form>

            {/* Existing Opinions */}
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Daftar Artikel Opini ({opinions.length})
              </h3>
              {opinions.map((op) => (
                <div
                  key={op.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E2D8] bg-white p-5"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#B89552]">
                      {op.category.id} · {op.date.id} · {op.readingTime.id}
                    </span>
                    <h4 className="font-editorial text-lg font-semibold text-[#141413]">
                      {op.title.id}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">{op.excerpt.id}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeOpinion(op.id)}
                    aria-label="Hapus artikel"
                    className="rounded-lg p-2 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-[#B89552]/45 bg-white p-4 shadow-xl"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <p className="flex-1 text-xs leading-relaxed text-[#141413]">{toast}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#57534E] hover:text-[#141413]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
