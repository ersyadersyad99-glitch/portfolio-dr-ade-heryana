import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, RefreshCw, Save } from 'lucide-react';
import {
  AdminAcademicMetricsPayload,
  DEFAULT_ACADEMIC_METRICS,
  fetchAdminMetrics,
  updateAdminMetrics,
} from '../../services/metricsApi';

interface AdminMetricsPanelProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
  onAuthExpired: (err: unknown, fallback: string) => void;
}

export const AdminMetricsPanel: React.FC<AdminMetricsPanelProps> = ({
  onNotify,
  onAuthExpired,
}) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [rgScore, setRgScore] = useState(DEFAULT_ACADEMIC_METRICS.researchGate.score);
  const [rgCitations, setRgCitations] = useState(
    String(DEFAULT_ACADEMIC_METRICS.researchGate.citations)
  );
  const [rgHIndex, setRgHIndex] = useState(String(DEFAULT_ACADEMIC_METRICS.researchGate.hIndex));
  const [rgPubsLabel, setRgPubsLabel] = useState(
    DEFAULT_ACADEMIC_METRICS.researchGate.publicationsLabel
  );

  const [scAutoSync, setScAutoSync] = useState(true);
  const [scCitations, setScCitations] = useState(
    String(DEFAULT_ACADEMIC_METRICS.scholar.citations)
  );
  const [scHIndex, setScHIndex] = useState(String(DEFAULT_ACADEMIC_METRICS.scholar.hIndex));
  const [scI10Index, setScI10Index] = useState(String(DEFAULT_ACADEMIC_METRICS.scholar.i10Index));

  const [sintaAutoSync, setSintaAutoSync] = useState(true);
  const [sintaOverall, setSintaOverall] = useState(DEFAULT_ACADEMIC_METRICS.sinta.overall);
  const [sinta3Yr, setSinta3Yr] = useState(DEFAULT_ACADEMIC_METRICS.sinta.threeYear);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminMetrics();
      setRgScore(data.researchGate.score);
      setRgCitations(String(data.researchGate.citations));
      setRgHIndex(String(data.researchGate.hIndex));
      setRgPubsLabel(data.researchGate.publicationsLabel);
      setScAutoSync(data.scholar.autoSync);
      setScCitations(String(data.scholar.citations));
      setScHIndex(String(data.scholar.hIndex));
      setScI10Index(String(data.scholar.i10Index));
      setSintaAutoSync(data.sinta.autoSync);
      setSintaOverall(data.sinta.overall);
      setSinta3Yr(data.sinta.threeYear);
    } catch (err) {
      onAuthExpired(err, 'Gagal memuat pengaturan metrik akademik.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: AdminAcademicMetricsPayload = {
        researchGate: {
          score: rgScore.trim() || '5.294',
          citations: Math.max(0, parseInt(rgCitations, 10) || 0),
          hIndex: Math.max(0, parseInt(rgHIndex, 10) || 0),
          publicationsLabel: rgPubsLabel.trim() || '230+',
        },
        scholar: {
          citations: Math.max(0, parseInt(scCitations, 10) || 0),
          hIndex: Math.max(0, parseInt(scHIndex, 10) || 0),
          i10Index: Math.max(0, parseInt(scI10Index, 10) || 0),
          autoSync: scAutoSync,
        },
        sinta: {
          overall: sintaOverall.trim() || '1.090',
          threeYear: sinta3Yr.trim() || '308',
          autoSync: sintaAutoSync,
        },
      };
      await updateAdminMetrics(payload);
      onNotify(
        'success',
        'Pengaturan Metrik Akademik tersimpan! Halaman beranda langsung menampilkan angka terbaru.'
      );
    } catch (err) {
      onAuthExpired(err, 'Gagal menyimpan pengaturan metrik akademik.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
            Pengaturan Metrik Akademik
          </h2>
          <p className="text-xs text-[#57534E]">
            Kelola skor ResearchGate, Google Scholar, dan SINTA yang tampil di halaman Beranda.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSettings()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F2A] hover:border-[#B89552] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-[#B89552] ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ResearchGate Card */}
        <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">ResearchGate</h3>
            <span className="rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-2.5 py-0.5 text-[11px] font-semibold text-[#0B1F2A]">
              Update Manual
            </span>
          </div>
          <p className="mt-1 text-xs text-[#57534E]">
            Perbarui langsung kapan pun angka di profil ResearchGate meningkat.
          </p>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#141413]">
                Research Interest Score
              </label>
              <input
                type="text"
                required
                value={rgScore}
                onChange={(e) => setRgScore(e.target.value)}
                placeholder="5.294"
                className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#141413]">Sitasi RG</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={rgCitations}
                  onChange={(e) => setRgCitations(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141413]">h-index RG</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={rgHIndex}
                  onChange={(e) => setRgHIndex(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141413]">
                Label Total Publikasi (Beranda)
              </label>
              <input
                type="text"
                required
                value={rgPubsLabel}
                onChange={(e) => setRgPubsLabel(e.target.value)}
                placeholder="230+"
                className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Google Scholar Card */}
        <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">Google Scholar</h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" />
              {scAutoSync ? 'Auto-Sync' : 'Manual'}
            </span>
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#141413]">
            <input
              type="checkbox"
              checked={scAutoSync}
              onChange={(e) => setScAutoSync(e.target.checked)}
              className="h-4 w-4 accent-[#0B1F2A]"
            />
            Ambil otomatis dari URL Google Scholar
          </label>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#141413]">
                Citations {scAutoSync ? '(Fallback)' : '(Aktif)'}
              </label>
              <input
                type="number"
                min={0}
                required
                value={scCitations}
                onChange={(e) => {
                  setScCitations(e.target.value);
                  setScAutoSync(false);
                }}
                className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#141413]">h-index</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={scHIndex}
                  onChange={(e) => {
                    setScHIndex(e.target.value);
                    setScAutoSync(false);
                  }}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141413]">i10-index</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={scI10Index}
                  onChange={(e) => {
                    setScI10Index(e.target.value);
                    setScAutoSync(false);
                  }}
                  className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SINTA Card */}
        <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">SINTA</h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              <Award className="h-3 w-3" />
              {sintaAutoSync ? 'Auto-Sync' : 'Manual'}
            </span>
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#141413]">
            <input
              type="checkbox"
              checked={sintaAutoSync}
              onChange={(e) => setSintaAutoSync(e.target.checked)}
              className="h-4 w-4 accent-[#0B1F2A]"
            />
            Ambil otomatis dari URL SINTA
          </label>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#141413]">
                SINTA Score Overall {sintaAutoSync ? '(Fallback)' : '(Aktif)'}
              </label>
              <input
                type="text"
                required
                value={sintaOverall}
                onChange={(e) => {
                  setSintaOverall(e.target.value);
                  setSintaAutoSync(false);
                }}
                placeholder="1.090"
                className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141413]">
                SINTA Score 3Yr
              </label>
              <input
                type="text"
                required
                value={sinta3Yr}
                onChange={(e) => {
                  setSinta3Yr(e.target.value);
                  setSintaAutoSync(false);
                }}
                placeholder="308"
                className="mt-1 w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-2 text-sm focus:border-[#B89552] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F2A] px-6 py-3 text-sm font-semibold text-[#FBF9F5] transition-colors hover:bg-[#133142] disabled:opacity-60"
        >
          <Save className="h-4 w-4 text-[#B89552]" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan Metrik'}
        </button>
      </div>
    </form>
  );
};
