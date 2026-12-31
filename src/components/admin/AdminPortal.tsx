import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Cloud,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  FileUp,
  GraduationCap,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import {
  adminLogin,
  adminLogout,
  AdminSession,
  ApiError,
  uploadMediaFile,
  verifyAdminSession,
} from '../../services/cmsApi';
import {
  ActivityProgressStatus,
  ContentStatus,
  OngoingActivity,
  OpinionArticle,
  PublicationCategoryKey,
  PublicationItem,
} from '../../types/portfolio';
import {
  formatLocalizedPeriod,
  formatLocalizedReadingTime,
  formatLocalizedTerm,
} from '../../utils/i18nDisplay';
import { AdminAnalyticsPanel } from './AdminAnalyticsPanel';
import { AdminMetricsPanel } from './AdminMetricsPanel';
import { AdminProfilePanel } from './AdminProfilePanel';

type AdminTab = 'analytics' | 'activities' | 'publications' | 'opinions' | 'profile' | 'metrics';
type StatusFilter = 'all' | ContentStatus;

const PROGRESS_BADGE: Record<ActivityProgressStatus, { label: string; cls: string }> = {
  ongoing: {
    label: 'Ongoing',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  pending: {
    label: 'Pending',
    cls: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  finished: {
    label: 'Finished',
    cls: 'border-[#0B1F2A]/25 bg-[#0B1F2A]/5 text-[#0B1F2A]',
  },
};

const STATUS_BADGE: Record<ContentStatus, { label: string; cls: string }> = {
  published: {
    label: 'Published',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  draft: {
    label: 'Draft',
    cls: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  archived: {
    label: 'Archived',
    cls: 'border-zinc-300 bg-zinc-100 text-zinc-700',
  },
};

export const AdminPortal: React.FC = () => {
  const {
    adminPublications,
    adminOpinions,
    adminActivities,
    isRefreshing,
    refreshAdminContent,
    createPublication,
    updatePublication,
    removePublication,
    createOpinion,
    updateOpinion,
    removeOpinion,
    createActivity,
    updateActivity,
    removeActivity,
  } = useContent();

  const [session, setSession] = useState<AdminSession | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Search & Status Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [previewItem, setPreviewItem] = useState<{ title: string; body: string; meta: string } | null>(
    null
  );

  // Login Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Activity Form (Create + Edit)
  const [editingActId, setEditingActId] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState('');
  const [actTitleEn, setActTitleEn] = useState('');
  const [actCategory, setActCategory] = useState('Penelitian');
  const [actPeriod, setActPeriod] = useState('2026');
  const [actPartner, setActPartner] = useState('Universitas Esa Unggul');
  const [actDesc, setActDesc] = useState('');
  const [actDescEn, setActDescEn] = useState('');
  const [actPhotoUrl, setActPhotoUrl] = useState('');
  const [actMediaId, setActMediaId] = useState('');
  const [actFeatured, setActFeatured] = useState(true);
  const [actPublishStatus, setActPublishStatus] = useState<ContentStatus>('published');
  const [actProgressStatus, setActProgressStatus] = useState<ActivityProgressStatus>('ongoing');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Publication Form (Create + Edit)
  const [editingPubId, setEditingPubId] = useState<string | null>(null);
  const [pubTitle, setPubTitle] = useState('');
  const [pubTitleEn, setPubTitleEn] = useState('');
  const [pubCategory, setPubCategory] = useState<Exclude<PublicationCategoryKey, 'all'>>('journal');
  const [pubYear, setPubYear] = useState(String(new Date().getFullYear()));
  const [pubPublisher, setPubPublisher] = useState('');
  const [pubAuthors, setPubAuthors] = useState('Dr. Ade Heryana, S.St, M.KM');
  const [pubDoi, setPubDoi] = useState('');
  const [pubExternalUrl, setPubExternalUrl] = useState('');
  const [pubAbstract, setPubAbstract] = useState('');
  const [pubAbstractEn, setPubAbstractEn] = useState('');
  const [pubKeywords, setPubKeywords] = useState('Kesehatan Masyarakat, Big Data');
  const [pubPdfUrl, setPubPdfUrl] = useState('');
  const [pubMediaId, setPubMediaId] = useState('');
  const [pubPdfFilename, setPubPdfFilename] = useState('');
  const [pubFileSize, setPubFileSize] = useState('PDF');
  const [pubFeatured, setPubFeatured] = useState(true);
  const [pubPublishStatus, setPubPublishStatus] = useState<ContentStatus>('published');
  const [uploadingPdf, setUploadingPdf] = useState(false);

  // Opinion Form (Create + Edit)
  const [editingOpId, setEditingOpId] = useState<string | null>(null);
  const [opTitle, setOpTitle] = useState('');
  const [opTitleEn, setOpTitleEn] = useState('');
  const [opSubtitle, setOpSubtitle] = useState('');
  const [opSubtitleEn, setOpSubtitleEn] = useState('');
  const [opCategory, setOpCategory] = useState('Kebijakan Kesehatan');
  const [opReadingTime, setOpReadingTime] = useState('5 menit baca');
  const [opBody, setOpBody] = useState('');
  const [opBodyEn, setOpBodyEn] = useState('');
  const [opTakeaways, setOpTakeaways] = useState('');
  const [opTakeawaysEn, setOpTakeawaysEn] = useState('');
  const [opPublishStatus, setOpPublishStatus] = useState<ContentStatus>('published');

  useEffect(() => {
    verifyAdminSession()
      .then((res) => {
        setSession(res);
        if (res) {
          void refreshAdminContent().catch((err) => {
            notify('error', err instanceof Error ? err.message : 'Gagal memuat konten D1.');
          });
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [refreshAdminContent]);

  const notify = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const handleApiError = (err: unknown, fallbackMsg: string) => {
    if (err instanceof ApiError && err.status === 401) {
      setSession(null);
      notify('error', err.message);
      return;
    }
    notify('error', err instanceof Error ? err.message : fallbackMsg);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminLogin(email, password);
      setSession(res);
      setPassword('');
      await refreshAdminContent();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setSession(null);
  };

  const resetActivityForm = () => {
    setEditingActId(null);
    setActTitle('');
    setActTitleEn('');
    setActCategory('Penelitian');
    setActPeriod('2026');
    setActPartner('Universitas Esa Unggul');
    setActDesc('');
    setActDescEn('');
    setActPhotoUrl('');
    setActMediaId('');
    setActFeatured(true);
    setActPublishStatus('published');
    setActProgressStatus('ongoing');
  };

  const resetPubForm = () => {
    setEditingPubId(null);
    setPubTitle('');
    setPubTitleEn('');
    setPubCategory('journal');
    setPubYear(String(new Date().getFullYear()));
    setPubPublisher('');
    setPubAuthors('Dr. Ade Heryana, S.St, M.KM');
    setPubDoi('');
    setPubExternalUrl('');
    setPubAbstract('');
    setPubAbstractEn('');
    setPubKeywords('Kesehatan Masyarakat, Big Data');
    setPubPdfUrl('');
    setPubMediaId('');
    setPubPdfFilename('');
    setPubFileSize('PDF');
    setPubFeatured(true);
    setPubPublishStatus('published');
  };

  const resetOpForm = () => {
    setEditingOpId(null);
    setOpTitle('');
    setOpTitleEn('');
    setOpSubtitle('');
    setOpSubtitleEn('');
    setOpCategory('Kebijakan Kesehatan');
    setOpReadingTime('5 menit baca');
    setOpBody('');
    setOpBodyEn('');
    setOpTakeaways('');
    setOpTakeawaysEn('');
    setOpPublishStatus('published');
  };

  const startEditActivity = (item: OngoingActivity) => {
    setEditingActId(item.id);
    setActTitle(item.title.id);
    setActTitleEn(item.title.en);
    setActCategory(item.category.id);
    setActPeriod(item.period.id);
    setActPartner(item.partner.id);
    setActDesc(item.description.id);
    setActDescEn(item.description.en);
    setActPhotoUrl(item.photoUrl || '');
    setActMediaId(item.mediaId || '');
    setActFeatured(Boolean(item.featured));
    setActPublishStatus(item.status || 'published');
    setActProgressStatus(item.progressStatus || 'ongoing');
  };

  const startEditPublication = (pub: PublicationItem) => {
    setEditingPubId(pub.id);
    setPubTitle(pub.title.id);
    setPubTitleEn(pub.title.en);
    setPubCategory(pub.categoryKey);
    setPubYear(String(pub.year));
    setPubPublisher(pub.publisher.id);
    setPubAuthors(pub.authors);
    setPubDoi(pub.doiOrIsbn);
    setPubExternalUrl(pub.externalUrl || '');
    setPubAbstract(pub.abstract.id);
    setPubAbstractEn(pub.abstract.en);
    setPubKeywords(pub.keywords.id.join(', '));
    setPubPdfUrl(pub.pdfPath || '');
    setPubMediaId(pub.mediaId || '');
    setPubPdfFilename(pub.pdfFilename || '');
    setPubFileSize(pub.fileSize || 'PDF');
    setPubFeatured(Boolean(pub.featured));
    setPubPublishStatus(pub.status || 'published');
  };

  const startEditOpinion = (op: OpinionArticle) => {
    setEditingOpId(op.id);
    setOpTitle(op.title.id);
    setOpTitleEn(op.title.en);
    setOpSubtitle(op.subtitle.id);
    setOpSubtitleEn(op.subtitle.en);
    setOpCategory(op.category.id);
    setOpReadingTime(op.readingTime.id);
    setOpBody(op.paragraphs.id.join('\n\n'));
    setOpBodyEn(op.paragraphs.en.join('\n\n'));
    setOpTakeaways(op.keyTakeaways.id.join('\n'));
    setOpTakeawaysEn(op.keyTakeaways.en.join('\n'));
    setOpPublishStatus(op.status || 'published');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadMediaFile(file, 'activities');
      setActPhotoUrl(uploaded.url);
      setActMediaId(uploaded.mediaId);
      notify('success', `Foto kegiatan tersimpan permanen di Cloudflare D1 (${uploaded.fileSize}).`);
    } catch (err) {
      handleApiError(err, 'Gagal mengunggah foto kegiatan ke D1.');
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
      setPubMediaId(uploaded.mediaId);
      setPubPdfFilename(uploaded.filename);
      setPubFileSize(uploaded.fileSize);
      notify('success', `PDF "${uploaded.filename}" tersimpan permanen di Cloudflare D1.`);
    } catch (err) {
      handleApiError(err, 'Gagal mengunggah file PDF ke D1.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSaveActivity = async (e: React.FormEvent, overrideStatus?: ContentStatus) => {
    e.preventDefault();
    if (!actTitle.trim()) return;
    setSaving(true);
    const status = overrideStatus ?? actPublishStatus;
    const item: OngoingActivity = {
      id: editingActId || `act-${Date.now()}`,
      title: { id: actTitle.trim(), en: actTitleEn.trim() || actTitle.trim() },
      category: {
        id: actCategory.trim(),
        en: formatLocalizedTerm(actCategory.trim(), 'en'),
      },
      period: {
        id: actPeriod.trim(),
        en: formatLocalizedPeriod(actPeriod.trim(), 'en'),
      },
      partner: { id: actPartner.trim(), en: actPartner.trim() },
      description: { id: actDesc.trim(), en: actDescEn.trim() || actDesc.trim() },
      statusNote: {
        id:
          actProgressStatus === 'finished'
            ? 'Selesai'
            : actProgressStatus === 'pending'
              ? 'Menunggu / Dijadwalkan'
              : 'Berlangsung',
        en:
          actProgressStatus === 'finished'
            ? 'Finished'
            : actProgressStatus === 'pending'
              ? 'Pending'
              : 'Ongoing',
      },
      photoUrl: actPhotoUrl || undefined,
      mediaId: actMediaId || undefined,
      featured: actFeatured,
      status,
      progressStatus: actProgressStatus,
    };
    try {
      if (editingActId) {
        await updateActivity(editingActId, item);
        notify('success', `Kegiatan diperbarui (${status}) dan disinkronkan dengan D1.`);
      } else {
        await createActivity(item);
        notify('success', `Kegiatan disimpan (${status}) ke Cloudflare D1.`);
      }
      resetActivityForm();
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan kegiatan ke D1. Isian formulir Anda tetap dipertahankan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePublication = async (e: React.FormEvent, overrideStatus?: ContentStatus) => {
    e.preventDefault();
    if (!pubTitle.trim()) return;
    setSaving(true);
    const status = overrideStatus ?? pubPublishStatus;
    const kwList = pubKeywords
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const item: PublicationItem = {
      id: editingPubId || `pub-${Date.now()}`,
      title: { id: pubTitle.trim(), en: pubTitleEn.trim() || pubTitle.trim() },
      categoryKey: pubCategory,
      year: Number(pubYear) || new Date().getFullYear(),
      publisher: {
        id: pubPublisher.trim() || 'Publikasi Ilmiah',
        en: pubPublisher.trim() || 'Academic Publication',
      },
      authors: pubAuthors.trim() || 'Dr. Ade Heryana, S.St, M.KM',
      doiOrIsbn: pubDoi.trim() || `PUBLIKASI · ${pubYear}`,
      abstract: { id: pubAbstract.trim(), en: pubAbstractEn.trim() || pubAbstract.trim() },
      keywords: { id: kwList, en: kwList },
      pages: { id: 'Naskah Lengkap', en: 'Full Text' },
      fileSize: pubFileSize,
      pdfPath: pubPdfUrl,
      mediaId: pubMediaId || undefined,
      pdfFilename: pubPdfFilename || `Heryana_${pubYear}_Karya_Ilmiah.pdf`,
      externalUrl: pubExternalUrl.trim() || undefined,
      featured: pubFeatured,
      status,
      source: 'curated',
    };
    try {
      if (editingPubId) {
        await updatePublication(editingPubId, item);
        notify('success', `Publikasi diperbarui (${status}) dan disinkronkan dengan D1.`);
      } else {
        await createPublication(item);
        notify('success', `Publikasi disimpan (${status}) ke Cloudflare D1.`);
      }
      resetPubForm();
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan publikasi ke D1. Isian formulir Anda tetap dipertahankan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOpinion = async (e: React.FormEvent, overrideStatus?: ContentStatus) => {
    e.preventDefault();
    if (!opTitle.trim() || !opBody.trim()) return;
    setSaving(true);
    const status = overrideStatus ?? opPublishStatus;
    const paragraphs = opBody
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const paragraphsEn = opBodyEn.trim()
      ? opBodyEn
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
      : paragraphs;
    const takeaways = opTakeaways
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);
    const takeawaysEn = opTakeawaysEn.trim()
      ? opTakeawaysEn
          .split('\n')
          .map((t) => t.trim())
          .filter(Boolean)
      : takeaways;
    const dateLabelId = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const dateLabelEn = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    const item: OpinionArticle = {
      id: editingOpId || `op-${Date.now()}`,
      title: { id: opTitle.trim(), en: opTitleEn.trim() || opTitle.trim() },
      subtitle: { id: opSubtitle.trim(), en: opSubtitleEn.trim() || opSubtitle.trim() },
      category: {
        id: opCategory.trim(),
        en: formatLocalizedTerm(opCategory.trim(), 'en'),
      },
      date: { id: dateLabelId, en: dateLabelEn },
      readingTime: {
        id: formatLocalizedReadingTime(opReadingTime.trim(), 'id'),
        en: formatLocalizedReadingTime(opReadingTime.trim(), 'en'),
      },
      excerpt: {
        id: paragraphs[0] || opSubtitle.trim(),
        en: paragraphsEn[0] || opSubtitleEn.trim() || opSubtitle.trim(),
      },
      paragraphs: { id: paragraphs, en: paragraphsEn },
      keyTakeaways: {
        id: takeaways.length > 0 ? takeaways : [opSubtitle.trim() || opTitle.trim()],
        en:
          takeawaysEn.length > 0
            ? takeawaysEn
            : [opSubtitleEn.trim() || opTitleEn.trim() || opSubtitle.trim() || opTitle.trim()],
      },
      status,
    };
    try {
      if (editingOpId) {
        await updateOpinion(editingOpId, item);
        notify('success', `Artikel Opini diperbarui (${status}) di Cloudflare D1.`);
      } else {
        await createOpinion(item);
        notify('success', `Artikel Opini disimpan (${status}) ke Cloudflare D1.`);
      }
      resetOpForm();
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan artikel ke D1. Isian formulir Anda tetap dipertahankan.');
    } finally {
      setSaving(false);
    }
  };

  const quickToggleStatus = async (
    type: 'publication' | 'opinion' | 'activity',
    item: PublicationItem | OpinionArticle | OngoingActivity,
    nextStatus: ContentStatus
  ) => {
    try {
      if (type === 'publication') {
        await updatePublication(item.id, { ...(item as PublicationItem), status: nextStatus });
      } else if (type === 'opinion') {
        await updateOpinion(item.id, { ...(item as OpinionArticle), status: nextStatus });
      } else {
        await updateActivity(item.id, { ...(item as OngoingActivity), status: nextStatus });
      }
      notify('success', `Status diubah menjadi "${nextStatus}" di Cloudflare D1.`);
    } catch (err) {
      handleApiError(err, 'Gagal mengubah status publikasi.');
    }
  };

  const handleDelete = async (type: 'publication' | 'opinion' | 'activity', id: string) => {
    try {
      if (type === 'publication') await removePublication(id);
      else if (type === 'opinion') await removeOpinion(id);
      else await removeActivity(id);
      notify('success', 'Item berhasil dihapus permanen dari Cloudflare D1.');
    } catch (err) {
      handleApiError(err, 'Gagal menghapus item dari D1.');
    }
  };

  const matchesFilter = (title: string, status?: ContentStatus) => {
    const s = status || 'published';
    if (statusFilter !== 'all' && s !== statusFilter) return false;
    if (!searchTerm.trim()) return true;
    return title.toLowerCase().includes(searchTerm.trim().toLowerCase());
  };

  const filteredActivities = useMemo(
    () => adminActivities.filter((a) => matchesFilter(a.title.id, a.status)),
    [adminActivities, searchTerm, statusFilter]
  );
  const filteredPublications = useMemo(
    () => adminPublications.filter((p) => matchesFilter(p.title.id, p.status)),
    [adminPublications, searchTerm, statusFilter]
  );
  const filteredOpinions = useMemo(
    () => adminOpinions.filter((o) => matchesFilter(o.title.id, o.status)),
    [adminOpinions, searchTerm, statusFilter]
  );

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
            analisis pengunjung secara langsung dan terintegrasi.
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
                placeholder="email@institusi.ac.id"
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
            Akses terbatas untuk administrator resmi. Sesi dilindungi cookie HttpOnly terenkripsi
            dan pembatasan percobaan login otomatis.
          </p>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'analytics', label: 'Grafik Pengunjung', icon: <BarChart3 className="h-4 w-4" /> },
    {
      id: 'activities',
      label: 'Kegiatan & Foto',
      icon: <Calendar className="h-4 w-4" />,
      count: adminActivities.length,
    },
    {
      id: 'publications',
      label: 'Publikasi & PDF',
      icon: <BookOpen className="h-4 w-4" />,
      count: adminPublications.length,
    },
    {
      id: 'opinions',
      label: 'Opini & Artikel',
      icon: <Feather className="h-4 w-4" />,
      count: adminOpinions.length,
    },
    {
      id: 'profile',
      label: 'Profil & Prestasi',
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      id: 'metrics',
      label: 'Metrik Akademik',
      icon: <Award className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#141413]">
      <header className="sticky top-0 z-30 border-b border-[#E7E2D8] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-xl font-semibold text-[#0B1F2A]">
              Portal Admin
            </span>
            {!session.d1Connected && (
              <span className="hidden items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 sm:inline-flex">
                <Cloud className="h-3 w-3" />
                Database Belum Terhubung (503)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void refreshAdminContent()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F2A] hover:border-[#B89552]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#B89552] ${isRefreshing ? 'animate-spin' : ''}`}
              />
              Sinkronkan
            </button>
            <Link
              to="/"
              className="rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#0B1F2A] hover:border-[#B89552]"
            >
              Lihat Website Utama
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#57534E] hover:border-red-300 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-[#E7E2D8] pb-4">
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

        {/* Search & Status Filter Bar for CMS Tabs */}
        {activeTab !== 'analytics' && activeTab !== 'metrics' && activeTab !== 'profile' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E2D8] bg-white p-3.5">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#57534E]/60" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari judul konten..."
                className="w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] py-2 pr-3 pl-9 text-xs focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'published', 'draft', 'archived'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    statusFilter === s
                      ? 'bg-[#0B1F2A] text-[#FBF9F5]'
                      : 'border border-[#E7E2D8] bg-[#FBF9F5] text-[#57534E] hover:border-[#B89552]'
                  }`}
                >
                  {s === 'all' ? 'Semua Status' : s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 1: ANALYTICS */}
        {activeTab === 'analytics' && <AdminAnalyticsPanel />}

        {activeTab === 'metrics' && (
          <AdminMetricsPanel onNotify={notify} onAuthExpired={handleApiError} />
        )}

        {activeTab === 'profile' && (
          <AdminProfilePanel onNotify={notify} onAuthExpired={handleApiError} />
        )}

        {/* TAB 2: ACTIVITIES */}
        {activeTab === 'activities' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={(e) => void handleSaveActivity(e)}
              className="space-y-4 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                  {editingActId ? 'Edit Kegiatan' : 'Tambah Kegiatan & Foto'}
                </h2>
                {editingActId && (
                  <button
                    type="button"
                    onClick={resetActivityForm}
                    className="text-xs font-semibold text-[#57534E] hover:text-[#0B1F2A]"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold">Judul Kegiatan (ID) *</label>
                <input
                  required
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  placeholder="Contoh: Seminar Nasional Kebijakan Kesehatan 2026"
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Title (English — Opsional)</label>
                <input
                  value={actTitleEn}
                  onChange={(e) => setActTitleEn(e.target.value)}
                  placeholder="Optional English title"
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
                <label className="block text-xs font-semibold">Deskripsi Kegiatan (ID) *</label>
                <textarea
                  required
                  rows={3}
                  value={actDesc}
                  onChange={(e) => setActDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Description (EN — Opsional)</label>
                <textarea
                  rows={2}
                  value={actDescEn}
                  onChange={(e) => setActDescEn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Last Status Kegiatan</label>
                  <select
                    value={actProgressStatus}
                    onChange={(e) =>
                      setActProgressStatus(e.target.value as ActivityProgressStatus)
                    }
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  >
                    <option value="ongoing">Ongoing (Berlangsung)</option>
                    <option value="pending">Pending (Menunggu)</option>
                    <option value="finished">Finished (Selesai)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Status Publikasi</label>
                  <select
                    value={actPublishStatus}
                    onChange={(e) => setActPublishStatus(e.target.value as ContentStatus)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  >
                    <option value="published">Published (Tampil Publik)</option>
                    <option value="draft">Draft (Tersembunyi)</option>
                    <option value="archived">Archived (Tersembunyi)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Upload Foto Kegiatan (Maks. 3 MB — Auto-Kompresi WebP/JPG)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#B89552]/60 bg-[#FBF9F5] px-4 py-3.5 text-xs font-semibold text-[#0B1F2A] hover:bg-[#F6EFE2]/60">
                  <ImageIcon className="h-4 w-4 text-[#B89552]" />
                  <span>{uploadingPhoto ? 'Mengunggah foto...' : 'Pilih Foto Dokumentasi'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {actPhotoUrl && (
                  <div className="mt-2.5 overflow-hidden rounded-lg border border-[#E7E2D8]">
                    <img
                      src={actPhotoUrl}
                      alt="Pratinjau foto kegiatan"
                      className="h-32 w-full object-cover"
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

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#133142] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4 text-[#B89552]" />
                  {editingActId ? 'Simpan Perubahan' : 'Simpan & Publikasikan'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={(e) => void handleSaveActivity(e, 'draft')}
                  className="rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-2.5 text-xs font-semibold text-[#57534E] hover:border-[#B89552] hover:text-[#0B1F2A]"
                >
                  Simpan Draft
                </button>
              </div>
            </form>

            <div className="space-y-3.5 lg:col-span-7">
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Daftar Kegiatan di D1 ({filteredActivities.length})
              </h3>
              {filteredActivities.map((item) => {
                const st = item.status || 'published';
                const prog = item.progressStatus || 'ongoing';
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#E7E2D8] bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-3.5">
                        {item.photoUrl && (
                          <img
                            src={item.photoUrl}
                            alt={item.title.id}
                            className="h-16 w-20 shrink-0 rounded-lg border border-[#E7E2D8] object-cover"
                          />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[st].cls}`}
                            >
                              {STATUS_BADGE[st].label}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${PROGRESS_BADGE[prog].cls}`}
                            >
                              {PROGRESS_BADGE[prog].label}
                            </span>
                            <span className="text-[11px] font-semibold text-[#B89552]">
                              {item.category.id} · {item.period.id}
                            </span>
                          </div>
                          <h4 className="font-editorial mt-1 text-lg font-semibold text-[#141413]">
                            {item.title.id}
                          </h4>
                          <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">
                            {item.description.id}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          title="Pratinjau"
                          onClick={() =>
                            setPreviewItem({
                              title: item.title.id,
                              meta: `${item.category.id} · ${item.period.id} · ${st}`,
                              body: item.description.id,
                            })
                          }
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#FBF9F5] hover:text-[#0B1F2A]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => startEditActivity(item)}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#F6EFE2] hover:text-[#0B1F2A]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title={st === 'published' ? 'Unpublish (Draft)' : 'Publish'}
                          onClick={() =>
                            void quickToggleStatus(
                              'activity',
                              item,
                              st === 'published' ? 'draft' : 'published'
                            )
                          }
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-amber-50 hover:text-amber-700"
                        >
                          {st === 'published' ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="Archive"
                          onClick={() => void quickToggleStatus('activity', item, 'archived')}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-zinc-100"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Hapus"
                          onClick={() => void handleDelete('activity', item.id)}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PUBLICATIONS */}
        {activeTab === 'publications' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={(e) => void handleSavePublication(e)}
              className="space-y-4 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                  {editingPubId ? 'Edit Karya Ilmiah' : 'Upload Karya Ilmiah & PDF'}
                </h2>
                {editingPubId && (
                  <button
                    type="button"
                    onClick={resetPubForm}
                    className="text-xs font-semibold text-[#57534E] hover:text-[#0B1F2A]"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold">Judul Karya Ilmiah (ID) *</label>
                <input
                  required
                  value={pubTitle}
                  onChange={(e) => setPubTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Title (English — Opsional)</label>
                <input
                  value={pubTitleEn}
                  onChange={(e) => setPubTitleEn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold">Kategori</label>
                  <select
                    value={pubCategory}
                    onChange={(e) =>
                      setPubCategory(e.target.value as Exclude<PublicationCategoryKey, 'all'>)
                    }
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-2 text-xs focus:border-[#B89552] focus:bg-white focus:outline-none"
                  >
                    <option value="journal">Jurnal</option>
                    <option value="book">Buku</option>
                    <option value="module">Modul</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Tahun</label>
                  <input
                    type="number"
                    value={pubYear}
                    onChange={(e) => setPubYear(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-2 text-xs focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Status</label>
                  <select
                    value={pubPublishStatus}
                    onChange={(e) => setPubPublishStatus(e.target.value as ContentStatus)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-2 text-xs focus:border-[#B89552] focus:bg-white focus:outline-none"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Jurnal / Penerbit *</label>
                <input
                  required
                  value={pubPublisher}
                  onChange={(e) => setPubPublisher(e.target.value)}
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
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Link ResearchGate / DOI (https://...)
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
                <label className="block text-xs font-semibold">Abstrak Singkat (ID) *</label>
                <textarea
                  required
                  rows={3}
                  value={pubAbstract}
                  onChange={(e) => setPubAbstract(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Abstract (EN — Opsional)</label>
                <textarea
                  rows={2}
                  value={pubAbstractEn}
                  onChange={(e) => setPubAbstractEn(e.target.value)}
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

              <div>
                <label className="block text-xs font-semibold">
                  Upload File PDF (Maks. 3 MB — atau tempel link di atas)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#B89552]/60 bg-[#FBF9F5] px-4 py-3.5 text-xs font-semibold text-[#0B1F2A] hover:bg-[#F6EFE2]/60">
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

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#133142] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4 text-[#B89552]" />
                  {editingPubId ? 'Simpan Perubahan' : 'Simpan & Publikasikan'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={(e) => void handleSavePublication(e, 'draft')}
                  className="rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-2.5 text-xs font-semibold text-[#57534E] hover:border-[#B89552] hover:text-[#0B1F2A]"
                >
                  Simpan Draft
                </button>
              </div>
            </form>

            <div className="space-y-3.5 lg:col-span-7">
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Daftar Karya Ilmiah di D1 ({filteredPublications.length})
              </h3>
              {filteredPublications.map((pub) => {
                const st = pub.status || 'published';
                return (
                  <div key={pub.id} className="rounded-xl border border-[#E7E2D8] bg-white p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[st].cls}`}
                          >
                            {STATUS_BADGE[st].label}
                          </span>
                          <span className="text-[11px] font-semibold text-[#B89552]">
                            {pub.categoryKey.toUpperCase()} · {pub.year} · {pub.fileSize}
                          </span>
                        </div>
                        <h4 className="font-editorial mt-1 text-lg font-semibold text-[#141413]">
                          {pub.title.id}
                        </h4>
                        <p className="mt-1 text-xs text-[#57534E]">{pub.publisher.id}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          title="Pratinjau"
                          onClick={() =>
                            setPreviewItem({
                              title: pub.title.id,
                              meta: `${pub.categoryKey.toUpperCase()} · ${pub.year} · ${st}`,
                              body: pub.abstract.id,
                            })
                          }
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#FBF9F5] hover:text-[#0B1F2A]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => startEditPublication(pub)}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#F6EFE2] hover:text-[#0B1F2A]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title={st === 'published' ? 'Unpublish (Draft)' : 'Publish'}
                          onClick={() =>
                            void quickToggleStatus(
                              'publication',
                              pub,
                              st === 'published' ? 'draft' : 'published'
                            )
                          }
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-amber-50 hover:text-amber-700"
                        >
                          {st === 'published' ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="Archive"
                          onClick={() => void quickToggleStatus('publication', pub, 'archived')}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-zinc-100"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Hapus"
                          onClick={() => void handleDelete('publication', pub.id)}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: OPINIONS */}
        {activeTab === 'opinions' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={(e) => void handleSaveOpinion(e)}
              className="space-y-4 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                  {editingOpId ? 'Edit Artikel Opini' : 'Tulis Artikel Opini & Esai'}
                </h2>
                {editingOpId && (
                  <button
                    type="button"
                    onClick={resetOpForm}
                    className="text-xs font-semibold text-[#57534E] hover:text-[#0B1F2A]"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold">Judul Artikel (ID) *</label>
                <input
                  required
                  value={opTitle}
                  onChange={(e) => setOpTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Title (English — Opsional)</label>
                <input
                  value={opTitleEn}
                  onChange={(e) => setOpTitleEn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Subjudul Singkat (ID)</label>
                <input
                  value={opSubtitle}
                  onChange={(e) => setOpSubtitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Subtitle (English — Opsional)
                </label>
                <input
                  value={opSubtitleEn}
                  onChange={(e) => setOpSubtitleEn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold">Topik</label>
                  <input
                    value={opCategory}
                    onChange={(e) => setOpCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-2 text-xs focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Waktu Baca</label>
                  <input
                    value={opReadingTime}
                    onChange={(e) => setOpReadingTime(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-2 text-xs focus:border-[#B89552] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Status</label>
                  <select
                    value={opPublishStatus}
                    onChange={(e) => setOpPublishStatus(e.target.value as ContentStatus)}
                    className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-2 text-xs focus:border-[#B89552] focus:bg-white focus:outline-none"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Isi Artikel (ID) * (pisahkan paragraf dengan baris kosong)
                </label>
                <textarea
                  required
                  rows={5}
                  value={opBody}
                  onChange={(e) => setOpBody(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Article Body (English — Opsional)
                </label>
                <textarea
                  rows={4}
                  value={opBodyEn}
                  onChange={(e) => setOpBodyEn(e.target.value)}
                  placeholder="Optional English paragraphs (blank line between paragraphs)"
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Poin Kunci (ID, satu poin per baris, opsional)
                </label>
                <textarea
                  rows={3}
                  value={opTakeaways}
                  onChange={(e) => setOpTakeaways(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Key Takeaways (English, one per line — Opsional)
                </label>
                <textarea
                  rows={2}
                  value={opTakeawaysEn}
                  onChange={(e) => setOpTakeawaysEn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#133142] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4 text-[#B89552]" />
                  {editingOpId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={(e) => void handleSaveOpinion(e, 'draft')}
                  className="rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-2.5 text-xs font-semibold text-[#57534E] hover:border-[#B89552] hover:text-[#0B1F2A]"
                >
                  Simpan Draft
                </button>
              </div>
            </form>

            <div className="space-y-3.5 lg:col-span-7">
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                Daftar Artikel Opini di D1 ({filteredOpinions.length})
              </h3>
              {filteredOpinions.map((op) => {
                const st = op.status || 'published';
                return (
                  <div key={op.id} className="rounded-xl border border-[#E7E2D8] bg-white p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[st].cls}`}
                          >
                            {STATUS_BADGE[st].label}
                          </span>
                          <span className="text-[11px] font-semibold text-[#B89552]">
                            {op.category.id} · {op.date.id} · {op.readingTime.id}
                          </span>
                        </div>
                        <h4 className="font-editorial mt-1 text-lg font-semibold text-[#141413]">
                          {op.title.id}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">{op.excerpt.id}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          title="Pratinjau"
                          onClick={() =>
                            setPreviewItem({
                              title: op.title.id,
                              meta: `${op.category.id} · ${op.date.id} · ${st}`,
                              body: op.paragraphs.id.join('\n\n'),
                            })
                          }
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#FBF9F5] hover:text-[#0B1F2A]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => startEditOpinion(op)}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#F6EFE2] hover:text-[#0B1F2A]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title={st === 'published' ? 'Unpublish (Draft)' : 'Publish'}
                          onClick={() =>
                            void quickToggleStatus(
                              'opinion',
                              op,
                              st === 'published' ? 'draft' : 'published'
                            )
                          }
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-amber-50 hover:text-amber-700"
                        >
                          {st === 'published' ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="Archive"
                          onClick={() => void quickToggleStatus('opinion', op, 'archived')}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-zinc-100"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Hapus"
                          onClick={() => void handleDelete('opinion', op.id)}
                          className="rounded-lg p-1.5 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F2A]/55 p-4 backdrop-blur-[2px]"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E7E2D8] pb-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#B89552] uppercase">
                  {previewItem.meta}
                </p>
                <h3 className="font-editorial mt-1 text-2xl font-semibold text-[#0B1F2A]">
                  {previewItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded p-1 text-[#57534E] hover:bg-[#FBF9F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#141413]">
              {previewItem.body}
            </p>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border bg-white p-4 shadow-xl ${
            toast.type === 'error' ? 'border-red-300' : 'border-[#B89552]/45'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          )}
          <p className="flex-1 text-xs leading-relaxed text-[#141413]">{toast.text}</p>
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
