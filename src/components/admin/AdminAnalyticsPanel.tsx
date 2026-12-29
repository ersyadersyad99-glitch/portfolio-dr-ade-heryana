import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  Download,
  Eye,
  Monitor,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { fetchAdminAnalytics } from '../../services/cmsApi';
import { AnalyticsOverview } from '../../types/portfolio';

const PIE_COLORS = ['#0B1F2A', '#B89552', '#57534E'];

export const AdminAnalyticsPanel: React.FC = () => {
  const [days, setDays] = useState<14 | 30>(14);
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async (range: 14 | 30) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminAnalytics(range);
      setData(res);
    } catch (err) {
      setData(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Data analitik Cloudflare D1 tidak tersedia saat ini.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAnalytics(days);
  }, [days]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
            Analisis Grafik Pengunjung (Cloudflare D1 Live)
          </h2>
          <p className="text-xs text-[#57534E]">
            Menampilkan data kunjungan dan unduhan PDF aktual langsung dari tabel{' '}
            <code className="font-mono">analytics_events</code> di Cloudflare D1.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E7E2D8] bg-white p-0.5 text-xs font-semibold">
            {([14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  days === d
                    ? 'bg-[#0B1F2A] text-[#FBF9F5]'
                    : 'text-[#57534E] hover:text-[#141413]'
                }`}
              >
                {d} Hari
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void loadAnalytics(days)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F2A] hover:border-[#B89552]"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#B89552] ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>
      </div>

      {/* Explicit Unavailable State — Never Fabricate Demo Numbers */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/80 p-5 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">Analitik D1 Tidak Tersedia</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">{error}</p>
          </div>
        </div>
      )}

      {!error && data && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E7E2D8] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#57534E]">
                <span>Total Kunjungan ({days}H)</span>
                <Eye className="h-4 w-4 text-[#B89552]" />
              </div>
              <p className="font-editorial mt-2 text-3xl font-semibold text-[#0B1F2A]">
                {data.summary.totalViews.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="rounded-xl border border-[#E7E2D8] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#57534E]">
                <span>7 Hari Terakhir</span>
                <TrendingUp className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="font-editorial mt-2 text-3xl font-semibold text-[#0B1F2A]">
                {data.summary.viewsLast7Days.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="rounded-xl border border-[#E7E2D8] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#57534E]">
                <span>Total Unduhan PDF</span>
                <Download className="h-4 w-4 text-[#B89552]" />
              </div>
              <p className="font-editorial mt-2 text-3xl font-semibold text-[#0B1F2A]">
                {data.summary.totalDownloads.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="rounded-xl border border-[#E7E2D8] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#57534E]">
                <span>Rata-rata / Hari</span>
                <BarChart3 className="h-4 w-4 text-[#B89552]" />
              </div>
              <p className="font-editorial mt-2 text-3xl font-semibold text-[#0B1F2A]">
                {data.summary.avgDailyViews}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
            <div className="mb-4">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                Tren Kunjungan & Unduhan PDF Harian
              </h3>
              <p className="text-xs text-[#57534E]">
                Garis Navy: Kunjungan Halaman · Garis Emas: Unduhan PDF
              </p>
            </div>

            {data.dailyTrend.length === 0 ? (
              <p className="py-12 text-center text-xs text-[#57534E]">
                Belum ada data kunjungan terekam pada rentang {days} hari terakhir.
              </p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.dailyTrend}
                    margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="navyGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0B1F2A" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#0B1F2A" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B89552" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#B89552" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#57534E' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E7E2D8',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="views"
                      name="Kunjungan"
                      stroke="#0B1F2A"
                      strokeWidth={2.2}
                      fill="url(#navyGradient)"
                    />
                    <Area
                      type="monotone"
                      dataKey="downloads"
                      name="Unduhan PDF"
                      stroke="#B89552"
                      strokeWidth={2}
                      fill="url(#goldGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-7">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                Halaman Paling Banyak Dikunjungi
              </h3>
              {data.topPages.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#57534E]">Belum ada data halaman.</p>
              ) : (
                <div className="mt-4 h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.topPages}
                      layout="vertical"
                      margin={{ top: 4, right: 18, left: 10, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#57534E' }} />
                      <YAxis
                        type="category"
                        dataKey="path"
                        width={130}
                        tick={{ fontSize: 11, fill: '#141413' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E7E2D8',
                          borderRadius: '10px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="views" name="Kunjungan" fill="#0B1F2A" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E7E2D8] bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                  Perangkat Pengunjung
                </h3>
                <Monitor className="h-4 w-4 text-[#B89552]" />
              </div>
              {data.devices.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#57534E]">
                  Belum ada data perangkat.
                </p>
              ) : (
                <>
                  <div className="mt-2 h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.devices}
                          dataKey="count"
                          nameKey="device"
                          innerRadius={48}
                          outerRadius={76}
                          paddingAngle={3}
                        >
                          {data.devices.map((entry, idx) => (
                            <Cell
                              key={entry.device}
                              fill={PIE_COLORS[idx % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
                    {data.devices.map((d, idx) => (
                      <span
                        key={d.device}
                        className="inline-flex items-center gap-1.5 text-[#57534E]"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        {d.device}: <strong className="text-[#141413]">{d.count}</strong>
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
            <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
              Karya Ilmiah & PDF Paling Banyak Diunduh
            </h3>
            {data.topDownloads.length === 0 ? (
              <p className="mt-4 text-xs text-[#57534E]">
                Belum ada unduhan PDF yang tercatat pada D1.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#E7E2D8]">
                {data.topDownloads.map((item, idx) => (
                  <div
                    key={item.title + idx}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span className="truncate font-medium text-[#141413]">{item.title}</span>
                    <span className="shrink-0 rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-3 py-0.5 text-xs font-semibold text-[#0B1F2A]">
                      {item.downloads} unduhan
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
