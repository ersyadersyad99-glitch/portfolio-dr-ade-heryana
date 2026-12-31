import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Award,
  BadgeCheck,
  Briefcase,
  Edit3,
  GraduationCap,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from '../../types/portfolio';
import {
  DEFAULT_PROFILE_DATA,
  fetchAdminProfile,
  ProfileDataPayload,
  updateAdminProfile,
} from '../../services/profileApi';
import { ProfileSortMode, sortProfileItems } from '../../utils/profileSort';
import { formatLocalizedInstitution } from '../../utils/i18nDisplay';

type ProfileSubTab = 'education' | 'experience' | 'certifications' | 'awards';

interface AdminProfilePanelProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
  onAuthExpired: (err: unknown, fallback: string) => void;
}

export const AdminProfilePanel: React.FC<AdminProfilePanelProps> = ({
  onNotify,
  onAuthExpired,
}) => {
  const [data, setData] = useState<ProfileDataPayload>(DEFAULT_PROFILE_DATA);
  const [subTab, setSubTab] = useState<ProfileSubTab>('education');
  const [sortMode, setSortMode] = useState<ProfileSortMode>('newest');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const sortedEducation = useMemo(
    () => sortProfileItems(data.education, sortMode, (i) => i.period, (i) => i.degree.id, 'id'),
    [data.education, sortMode]
  );
  const sortedExperience = useMemo(
    () => sortProfileItems(data.experience, sortMode, (i) => i.period.id, (i) => i.role.id, 'id'),
    [data.experience, sortMode]
  );
  const sortedCertifications = useMemo(
    () => sortProfileItems(data.certifications, sortMode, (i) => i.year, (i) => i.title.id, 'id'),
    [data.certifications, sortMode]
  );
  const sortedAwards = useMemo(
    () => sortProfileItems(data.awards, sortMode, (i) => i.year, (i) => i.title.id, 'id'),
    [data.awards, sortMode]
  );

  // Education form
  const [editEduId, setEditEduId] = useState<string | null>(null);
  const [eduDegree, setEduDegree] = useState('');
  const [eduDegreeEn, setEduDegreeEn] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduFieldEn, setEduFieldEn] = useState('');
  const [eduInst, setEduInst] = useState('');
  const [eduInstEn, setEduInstEn] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');
  const [eduDissertation, setEduDissertation] = useState('');
  const [eduDissertationEn, setEduDissertationEn] = useState('');
  const [eduHonors, setEduHonors] = useState('');

  // Experience form
  const [editExpId, setEditExpId] = useState<string | null>(null);
  const [expRole, setExpRole] = useState('');
  const [expRoleEn, setExpRoleEn] = useState('');
  const [expInst, setExpInst] = useState('');
  const [expInstEn, setExpInstEn] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expType, setExpType] = useState('Akademik');
  const [expTypeEn, setExpTypeEn] = useState('Academic');
  const [expDesc, setExpDesc] = useState('');
  const [expDescEn, setExpDescEn] = useState('');

  // Certification form
  const [editCertId, setEditCertId] = useState<string | null>(null);
  const [certTitle, setCertTitle] = useState('');
  const [certTitleEn, setCertTitleEn] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certIssuerEn, setCertIssuerEn] = useState('');
  const [certYear, setCertYear] = useState('');
  const [certCode, setCertCode] = useState('');

  // Award form
  const [editAwdId, setEditAwdId] = useState<string | null>(null);
  const [awdYear, setAwdYear] = useState('');
  const [awdTitle, setAwdTitle] = useState('');
  const [awdTitleEn, setAwdTitleEn] = useState('');
  const [awdInst, setAwdInst] = useState('');
  const [awdInstEn, setAwdInstEn] = useState('');
  const [awdDesc, setAwdDesc] = useState('');
  const [awdDescEn, setAwdDescEn] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminProfile();
      setData(res);
    } catch (err) {
      onAuthExpired(err, 'Gagal memuat data Profil & Prestasi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const persistProfile = async (next: ProfileDataPayload, successMsg: string) => {
    setSaving(true);
    try {
      await updateAdminProfile(next);
      setData(next);
      onNotify('success', successMsg);
    } catch (err) {
      onAuthExpired(err, 'Gagal menyimpan perubahan Profil & Prestasi.');
    } finally {
      setSaving(false);
    }
  };

  const resetEdu = () => {
    setEditEduId(null);
    setEduDegree('');
    setEduDegreeEn('');
    setEduField('');
    setEduFieldEn('');
    setEduInst('');
    setEduInstEn('');
    setEduPeriod('');
    setEduDissertation('');
    setEduDissertationEn('');
    setEduHonors('');
  };

  const resetExp = () => {
    setEditExpId(null);
    setExpRole('');
    setExpRoleEn('');
    setExpInst('');
    setExpInstEn('');
    setExpPeriod('');
    setExpType('Akademik');
    setExpTypeEn('Academic');
    setExpDesc('');
    setExpDescEn('');
  };

  const resetCert = () => {
    setEditCertId(null);
    setCertTitle('');
    setCertTitleEn('');
    setCertIssuer('');
    setCertIssuerEn('');
    setCertYear('');
    setCertCode('');
  };

  const resetAwd = () => {
    setEditAwdId(null);
    setAwdYear('');
    setAwdTitle('');
    setAwdTitleEn('');
    setAwdInst('');
    setAwdInstEn('');
    setAwdDesc('');
    setAwdDescEn('');
  };

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduDegree.trim() || !eduInst.trim()) return;
    const item: EducationItem = {
      id: editEduId || `edu-${Date.now()}`,
      degree: { id: eduDegree.trim(), en: eduDegreeEn.trim() || eduDegree.trim() },
      field: { id: eduField.trim() || eduDegree.trim(), en: eduFieldEn.trim() || eduField.trim() || eduDegree.trim() },
      institution: {
        id: eduInst.trim(),
        en: eduInstEn.trim() || formatLocalizedInstitution(eduInst.trim(), 'en'),
      },
      period: eduPeriod.trim() || '2026',
      ...(eduDissertation.trim()
        ? {
            dissertation: {
              id: eduDissertation.trim(),
              en: eduDissertationEn.trim() || eduDissertation.trim(),
            },
          }
        : {}),
      ...(eduHonors.trim()
        ? { honors: { id: eduHonors.trim(), en: eduHonors.trim() } }
        : {}),
    };
    const nextList = editEduId
      ? data.education.map((x) => (x.id === editEduId ? item : x))
      : [item, ...data.education];
    await persistProfile(
      { ...data, education: nextList },
      editEduId ? 'Riwayat pendidikan diperbarui.' : 'Riwayat pendidikan ditambahkan.'
    );
    resetEdu();
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expRole.trim() || !expInst.trim()) return;
    const periodId = expPeriod.trim() || '2026';
    const periodEn = periodId.replace(/sekarang/gi, 'Present');
    const item: ExperienceItem = {
      id: editExpId || `exp-${Date.now()}`,
      role: { id: expRole.trim(), en: expRoleEn.trim() || expRole.trim() },
      institution: {
        id: expInst.trim(),
        en: expInstEn.trim() || formatLocalizedInstitution(expInst.trim(), 'en'),
      },
      period: { id: periodId, en: periodEn },
      type: { id: expType.trim() || 'Akademik', en: expTypeEn.trim() || expType.trim() || 'Academic' },
      description: { id: expDesc.trim(), en: expDescEn.trim() || expDesc.trim() },
    };
    const nextList = editExpId
      ? data.experience.map((x) => (x.id === editExpId ? item : x))
      : [item, ...data.experience];
    await persistProfile(
      { ...data, experience: nextList },
      editExpId ? 'Riwayat pekerjaan diperbarui.' : 'Riwayat pekerjaan ditambahkan.'
    );
    resetExp();
  };

  const handleSaveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certIssuer.trim()) return;
    const item: CertificationItem = {
      id: editCertId || `cert-${Date.now()}`,
      title: { id: certTitle.trim(), en: certTitleEn.trim() || certTitle.trim() },
      issuer: {
        id: certIssuer.trim(),
        en: certIssuerEn.trim() || formatLocalizedInstitution(certIssuer.trim(), 'en'),
      },
      year: certYear.trim() || String(new Date().getFullYear()),
      ...(certCode.trim() ? { credentialCode: certCode.trim() } : {}),
    };
    const nextList = editCertId
      ? data.certifications.map((x) => (x.id === editCertId ? item : x))
      : [item, ...data.certifications];
    await persistProfile(
      { ...data, certifications: nextList },
      editCertId ? 'Pelatihan & sertifikasi diperbarui.' : 'Pelatihan & sertifikasi ditambahkan.'
    );
    resetCert();
  };

  const handleSaveAwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!awdTitle.trim() || !awdInst.trim()) return;
    const item: AwardItem = {
      id: editAwdId || `awd-${Date.now()}`,
      year: awdYear.trim() || String(new Date().getFullYear()),
      title: { id: awdTitle.trim(), en: awdTitleEn.trim() || awdTitle.trim() },
      institution: {
        id: awdInst.trim(),
        en: awdInstEn.trim() || formatLocalizedInstitution(awdInst.trim(), 'en'),
      },
      description: { id: awdDesc.trim(), en: awdDescEn.trim() || awdDesc.trim() },
    };
    const nextList = editAwdId
      ? data.awards.map((x) => (x.id === editAwdId ? item : x))
      : [item, ...data.awards];
    await persistProfile(
      { ...data, awards: nextList },
      editAwdId ? 'Prestasi & penghargaan diperbarui.' : 'Prestasi & penghargaan ditambahkan.'
    );
    resetAwd();
  };

  const handleDelete = async (section: ProfileSubTab, id: string) => {
    if (!window.confirm('Hapus item ini dari halaman Profil & Prestasi?')) return;
    const next: ProfileDataPayload = {
      ...data,
      [section]: data[section].filter((x) => x.id !== id),
    };
    await persistProfile(next, 'Item berhasil dihapus dari Profil & Prestasi.');
  };

  const subTabs: { id: ProfileSubTab; label: string; icon: React.ReactNode; count: number }[] = [
    { id: 'education', label: 'Pendidikan', icon: <GraduationCap className="h-3.5 w-3.5" />, count: data.education.length },
    { id: 'experience', label: 'Riwayat Pekerjaan', icon: <Briefcase className="h-3.5 w-3.5" />, count: data.experience.length },
    { id: 'certifications', label: 'Pelatihan & Sertifikasi', icon: <BadgeCheck className="h-3.5 w-3.5" />, count: data.certifications.length },
    { id: 'awards', label: 'Prestasi & Penghargaan', icon: <Award className="h-3.5 w-3.5" />, count: data.awards.length },
  ];

  const inputCls =
    'mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
            Kelola Halaman Profil &amp; Prestasi
          </h2>
          <p className="text-xs text-[#57534E]">
            Tambah, ubah, atau hapus riwayat pendidikan, pekerjaan, sertifikasi, dan penghargaan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadProfile()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F2A] hover:border-[#B89552] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-[#B89552] ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      {/* Sub-tabs & Sort Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {subTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                subTab === t.id
                  ? 'border-[#0B1F2A] bg-[#0B1F2A] text-[#FBF9F5]'
                  : 'border-[#E7E2D8] bg-white text-[#57534E] hover:border-[#B89552]'
              }`}
            >
              <span className={subTab === t.id ? 'text-[#B89552]' : ''}>{t.icon}</span>
              {t.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  subTab === t.id ? 'bg-white/15 text-[#FBF9F5]' : 'bg-[#FBF9F5] text-[#57534E]'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-[#E7E2D8] bg-white px-3 py-1.5">
          <ArrowUpDown className="h-3.5 w-3.5 text-[#B89552]" />
          <label htmlFor="admin-profile-sort" className="text-xs font-semibold text-[#57534E]">
            Urutkan:
          </label>
          <select
            id="admin-profile-sort"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as ProfileSortMode)}
            className="bg-transparent text-xs font-semibold text-[#0B1F2A] focus:outline-none"
          >
            <option value="newest">Terbaru → Terlama</option>
            <option value="oldest">Terlama → Terbaru</option>
            <option value="az">Abjad A → Z</option>
            <option value="za">Abjad Z → A</option>
          </select>
        </div>
      </div>

      {/* 1. EDUCATION */}
      {subTab === 'education' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSaveEdu(e)}
            className="space-y-3.5 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                {editEduId ? 'Edit Pendidikan' : 'Tambah Pendidikan'}
              </h3>
              {editEduId && (
                <button type="button" onClick={resetEdu} className="text-xs font-semibold text-[#57534E]">
                  Batal
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold">Jenjang / Gelar (ID) *</label>
              <input required value={eduDegree} onChange={(e) => setEduDegree(e.target.value)} placeholder="Doktor Ilmu Kesehatan Masyarakat (Dr.)" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Degree (EN — Opsional)</label>
              <input value={eduDegreeEn} onChange={(e) => setEduDegreeEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Bidang Studi / Prodi (ID) *</label>
              <input required value={eduField} onChange={(e) => setEduField(e.target.value)} placeholder="Ilmu Kesehatan Masyarakat" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Field of Study (EN — Opsional)</label>
              <input value={eduFieldEn} onChange={(e) => setEduFieldEn(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold">Institusi (ID) *</label>
                <input required value={eduInst} onChange={(e) => setEduInst(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold">Periode / Tahun *</label>
                <input required value={eduPeriod} onChange={(e) => setEduPeriod(e.target.value)} placeholder="2018 – 2022" className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold">Institution (EN — Opsional)</label>
              <input value={eduInstEn} onChange={(e) => setEduInstEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Disertasi / Fokus Riset (ID — Opsional)</label>
              <textarea rows={2} value={eduDissertation} onChange={(e) => setEduDissertation(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Dissertation / Focus (EN — Opsional)</label>
              <textarea rows={2} value={eduDissertationEn} onChange={(e) => setEduDissertationEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Predikat / Honors (Opsional)</label>
              <input value={eduHonors} onChange={(e) => setEduHonors(e.target.value)} placeholder="Cum Laude" className={inputCls} />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#133142] disabled:opacity-60"
            >
              <Plus className="h-4 w-4 text-[#B89552]" />
              {editEduId ? 'Simpan Perubahan' : 'Tambah Pendidikan'}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {sortedEducation.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E2D8] bg-white p-5">
                <div>
                  <span className="text-[11px] font-semibold text-[#B89552]">{item.period}</span>
                  <h4 className="font-editorial text-lg font-semibold text-[#0B1F2A]">
                    {item.degree.id} — {item.field.id}
                  </h4>
                  <p className="text-xs font-medium text-[#141413]">{item.institution.id}</p>
                  {item.institution.en && item.institution.en !== item.institution.id && (
                    <p className="text-[11px] text-[#57534E]">
                      EN: {formatLocalizedInstitution(item.institution.en, 'en')}
                    </p>
                  )}
                  {item.dissertation?.id && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">{item.dissertation.id}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => {
                      setEditEduId(item.id);
                      setEduDegree(item.degree.id);
                      setEduDegreeEn(item.degree.en);
                      setEduField(item.field.id);
                      setEduFieldEn(item.field.en);
                      setEduInst(item.institution.id);
                      setEduInstEn(item.institution.en);
                      setEduPeriod(item.period);
                      setEduDissertation(item.dissertation?.id || '');
                      setEduDissertationEn(item.dissertation?.en || '');
                      setEduHonors(item.honors?.id || '');
                    }}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#F6EFE2] hover:text-[#0B1F2A]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Hapus"
                    onClick={() => void handleDelete('education', item.id)}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. EXPERIENCE */}
      {subTab === 'experience' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSaveExp(e)}
            className="space-y-3.5 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                {editExpId ? 'Edit Riwayat Pekerjaan' : 'Tambah Riwayat Pekerjaan'}
              </h3>
              {editExpId && (
                <button type="button" onClick={resetExp} className="text-xs font-semibold text-[#57534E]">
                  Batal
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold">Jabatan / Peran (ID) *</label>
              <input required value={expRole} onChange={(e) => setExpRole(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Role (EN — Opsional)</label>
              <input value={expRoleEn} onChange={(e) => setExpRoleEn(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold">Institusi (ID) *</label>
                <input required value={expInst} onChange={(e) => setExpInst(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold">Periode *</label>
                <input required value={expPeriod} onChange={(e) => setExpPeriod(e.target.value)} placeholder="2025 – Sekarang" className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold">Institution (EN — Opsional, kosongkan agar ikut ID)</label>
              <input value={expInstEn} onChange={(e) => setExpInstEn(e.target.value)} placeholder="Optional English institution name" className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold">Tipe (ID)</label>
                <input value={expType} onChange={(e) => setExpType(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold">Type (EN)</label>
                <input value={expTypeEn} onChange={(e) => setExpTypeEn(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold">Deskripsi (ID)</label>
              <textarea rows={3} value={expDesc} onChange={(e) => setExpDesc(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Description (EN — Opsional)</label>
              <textarea rows={2} value={expDescEn} onChange={(e) => setExpDescEn(e.target.value)} className={inputCls} />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#133142] disabled:opacity-60"
            >
              <Plus className="h-4 w-4 text-[#B89552]" />
              {editExpId ? 'Simpan Perubahan' : 'Tambah Pekerjaan'}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {sortedExperience.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E2D8] bg-white p-5">
                <div>
                  <span className="text-[11px] font-semibold text-[#B89552]">
                    {item.type.id} · {item.period.id}
                  </span>
                  <h4 className="font-editorial text-lg font-semibold text-[#0B1F2A]">{item.role.id}</h4>
                  <p className="text-xs font-medium text-[#141413]">{item.institution.id}</p>
                  {item.institution.en && item.institution.en !== item.institution.id && (
                    <p className="text-[11px] text-[#57534E]">
                      EN: {formatLocalizedInstitution(item.institution.en, 'en')}
                    </p>
                  )}
                  <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">{item.description.id}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => {
                      setEditExpId(item.id);
                      setExpRole(item.role.id);
                      setExpRoleEn(item.role.en);
                      setExpInst(item.institution.id);
                      setExpInstEn(item.institution.en);
                      setExpPeriod(item.period.id);
                      setExpType(item.type.id);
                      setExpTypeEn(item.type.en);
                      setExpDesc(item.description.id);
                      setExpDescEn(item.description.en);
                    }}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#F6EFE2] hover:text-[#0B1F2A]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Hapus"
                    onClick={() => void handleDelete('experience', item.id)}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. CERTIFICATIONS */}
      {subTab === 'certifications' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSaveCert(e)}
            className="space-y-3.5 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                {editCertId ? 'Edit Sertifikasi' : 'Tambah Pelatihan & Sertifikasi'}
              </h3>
              {editCertId && (
                <button type="button" onClick={resetCert} className="text-xs font-semibold text-[#57534E]">
                  Batal
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold">Judul Pelatihan / Sertifikasi (ID) *</label>
              <input required value={certTitle} onChange={(e) => setCertTitle(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Title (EN — Opsional)</label>
              <input value={certTitleEn} onChange={(e) => setCertTitleEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Penyelenggara (ID) *</label>
              <input required value={certIssuer} onChange={(e) => setCertIssuer(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Issuer (EN — Opsional)</label>
              <input value={certIssuerEn} onChange={(e) => setCertIssuerEn(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold">Tahun *</label>
                <input required value={certYear} onChange={(e) => setCertYear(e.target.value)} placeholder="2025" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold">Kode / Kredensial (Opsional)</label>
                <input value={certCode} onChange={(e) => setCertCode(e.target.value)} className={inputCls} />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#133142] disabled:opacity-60"
            >
              <Plus className="h-4 w-4 text-[#B89552]" />
              {editCertId ? 'Simpan Perubahan' : 'Tambah Sertifikasi'}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {sortedCertifications.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E2D8] bg-white p-5">
                <div>
                  <span className="text-[11px] font-semibold text-[#B89552]">
                    {item.year} {item.credentialCode ? `· ${item.credentialCode}` : ''}
                  </span>
                  <h4 className="font-editorial text-lg font-semibold text-[#0B1F2A]">{item.title.id}</h4>
                  <p className="text-xs text-[#57534E]">{item.issuer.id}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => {
                      setEditCertId(item.id);
                      setCertTitle(item.title.id);
                      setCertTitleEn(item.title.en);
                      setCertIssuer(item.issuer.id);
                      setCertIssuerEn(item.issuer.en);
                      setCertYear(item.year);
                      setCertCode(item.credentialCode || '');
                    }}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#F6EFE2] hover:text-[#0B1F2A]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Hapus"
                    onClick={() => void handleDelete('certifications', item.id)}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. AWARDS */}
      {subTab === 'awards' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSaveAwd(e)}
            className="space-y-3.5 rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                {editAwdId ? 'Edit Prestasi & Penghargaan' : 'Tambah Prestasi & Penghargaan'}
              </h3>
              {editAwdId && (
                <button type="button" onClick={resetAwd} className="text-xs font-semibold text-[#57534E]">
                  Batal
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold">Tahun *</label>
                <input required value={awdYear} onChange={(e) => setAwdYear(e.target.value)} placeholder="2026" className={inputCls} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold">Judul Penghargaan (ID) *</label>
                <input required value={awdTitle} onChange={(e) => setAwdTitle(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold">Award Title (EN — Opsional)</label>
              <input value={awdTitleEn} onChange={(e) => setAwdTitleEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Institusi Pemberi (ID) *</label>
              <input required value={awdInst} onChange={(e) => setAwdInst(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Institution (EN — Opsional)</label>
              <input value={awdInstEn} onChange={(e) => setAwdInstEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Deskripsi (ID)</label>
              <textarea rows={3} value={awdDesc} onChange={(e) => setAwdDesc(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold">Description (EN — Opsional)</label>
              <textarea rows={2} value={awdDescEn} onChange={(e) => setAwdDescEn(e.target.value)} className={inputCls} />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#133142] disabled:opacity-60"
            >
              <Plus className="h-4 w-4 text-[#B89552]" />
              {editAwdId ? 'Simpan Perubahan' : 'Tambah Penghargaan'}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {sortedAwards.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E2D8] bg-white p-5">
                <div>
                  <span className="text-[11px] font-semibold text-[#B89552]">{item.year}</span>
                  <h4 className="font-editorial text-lg font-semibold text-[#0B1F2A]">{item.title.id}</h4>
                  <p className="text-xs font-medium text-[#141413]">{item.institution.id}</p>
                  {item.institution.en && item.institution.en !== item.institution.id && (
                    <p className="text-[11px] text-[#57534E]">
                      EN: {formatLocalizedInstitution(item.institution.en, 'en')}
                    </p>
                  )}
                  <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">{item.description.id}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => {
                      setEditAwdId(item.id);
                      setAwdYear(item.year);
                      setAwdTitle(item.title.id);
                      setAwdTitleEn(item.title.en);
                      setAwdInst(item.institution.id);
                      setAwdInstEn(item.institution.en);
                      setAwdDesc(item.description.id);
                      setAwdDescEn(item.description.en);
                    }}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-[#F6EFE2] hover:text-[#0B1F2A]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Hapus"
                    onClick={() => void handleDelete('awards', item.id)}
                    className="rounded-lg p-1.5 text-[#57534E] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
