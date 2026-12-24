import { OngoingActivity } from '../types/portfolio';

export const ONGOING_ACTIVITIES: OngoingActivity[] = [
  {
    id: 'act-1',
    title: {
      id: 'Riset Multi-Senter Kesiapan Tata Kelola Data Integrasi Layanan Primer',
      en: 'Multi-Center Study on Data Governance Readiness for Primary Care Integration',
    },
    category: { id: 'Penelitian', en: 'Research' },
    period: { id: '2025 – 2026', en: '2025 – 2026' },
    partner: {
      id: 'Hibah Penelitian Terapan Nasional & 3 Dinas Kesehatan Kab/Kota',
      en: 'National Applied Research Grant & 3 Regional Health Offices',
    },
    description: {
      id: 'Penelitian implementasi yang mengevaluasi kualitas pencatatan rekam medis elektronik, alur rujukan berjenjang, dan model pelatihan analisis data bagi tim puskesmas.',
      en: 'Implementation research evaluating electronic medical record quality, tiered referral workflows, and data analytics capacity-building models for primary care teams.',
    },
    statusNote: {
      id: 'Tahap Pengumpulan Data Lapangan & Validasi Instrumen',
      en: 'Field Data Collection & Instrument Validation Phase',
    },
    featured: true,
  },
  {
    id: 'act-2',
    title: {
      id: 'Pengampuan Mata Kuliah Metodologi Penelitian & Biostatistika Lanjut',
      en: 'Graduate & Undergraduate Lecturing in Research Methodology & Biostatistics',
    },
    category: { id: 'Pengajaran', en: 'Lecturing' },
    period: { id: 'Semester Ganjil 2026/2027', en: 'Fall Semester 2026/2027' },
    partner: {
      id: 'Program Sarjana & Magister Ilmu Kesehatan Masyarakat',
      en: 'Undergraduate & Master of Public Health Programs',
    },
    description: {
      id: 'Mengajar kelas reguler dan pascasarjana dengan pendekatan pembelajaran berbasis studi kasus riset riil, praktik analisis data statistik, serta bimbingan publikasi mahasiswa.',
      en: 'Leading seminar and practicum courses anchored in real-world health datasets, multivariable statistical analysis, and mentored student scholarly publishing.',
    },
    statusNote: {
      id: 'Perkuliahan & Bimbingan Tugas Akhir Aktif',
      en: 'Active Coursework & Thesis Supervision',
    },
    featured: true,
  },
  {
    id: 'act-3',
    title: {
      id: 'Pendampingan Penyusunan Rencana Strategis & Peta Jalan Mutu RSUD',
      en: 'Strategic Planning & Clinical Quality Roadmap Advisory for Regional Hospitals',
    },
    category: { id: 'Konsultansi', en: 'Advisory' },
    period: { id: '2026', en: '2026' },
    partner: {
      id: 'Jejaring Rumah Sakit Umum Daerah Wilayah Jawa Barat & Banten',
      en: 'Regional Public Hospital Network — West Java & Banten',
    },
    description: {
      id: 'Memberikan asistensi teknis penyusunan indikator mutu klinis, efisiensi unit pelayanan, dan kesiapan survei akreditasi rumah sakit berbasis standar terbaru.',
      en: 'Providing executive technical assistance on clinical quality KPIs, service-line efficiency, and hospital accreditation readiness under updated national standards.',
    },
    statusNote: {
      id: 'Evaluasi Kinerja Triwulanan & Lokakarya Direksi',
      en: 'Quarterly Performance Reviews & Executive Workshops',
    },
  },
  {
    id: 'act-4',
    title: {
      id: 'Program Pengabdian: Kader Posyandu Melek Data untuk Pencegahan Hipertensi',
      en: 'Community Outreach: Data-Literate Health Cadres for Hypertension Prevention',
    },
    category: { id: 'Pengabdian Masyarakat', en: 'Community Service' },
    period: { id: '2026', en: '2026' },
    partner: {
      id: 'Puskesmas Kecamatan & PKK Wilayah Binaan Jakarta Barat',
      en: 'District Health Center & Community Partners, West Jakarta',
    },
    description: {
      id: 'Pelatihan pencatatan faktor risiko penyakit tidak menular secara terstruktur bagi 60 kader kesehatan lokal agar pemantauan tekanan darah warga lansia lebih akurat.',
      en: 'Training 60 community health cadres in structured NCD risk-factor tracking to improve blood pressure monitoring accuracy for elderly residents.',
    },
    statusNote: {
      id: 'Pendampingan Bulanan & Evaluasi Cakupan Skrining',
      en: 'Monthly Mentorship & Screening Coverage Audits',
    },
  },
  {
    id: 'act-5',
    title: {
      id: 'Dewan Penyunting & Mitra Bestari Jurnal Kesehatan Masyarakat Nasional',
      en: 'Editorial Board & Peer Reviewer for Accredited National Public Health Journals',
    },
    category: { id: 'Penelitian', en: 'Research' },
    period: { id: 'Berkelanjutan', en: 'Continuous' },
    partner: {
      id: '3 Jurnal Terakreditasi SINTA 1 & SINTA 2',
      en: '3 Nationally Accredited SINTA 1 & SINTA 2 Journals',
    },
    description: {
      id: 'Berperan sebagai reviewer dan editor bagian untuk naskah ilmiah di bidang administrasi kebijakan kesehatan, manajemen mutu, dan biostatistika terapan.',
      en: 'Serving as section editor and peer reviewer for manuscripts in health policy administration, quality governance, and applied biostatistics.',
    },
    statusNote: {
      id: 'Telaah Sejawat Rutin Edisi 2026–2027',
      en: 'Ongoing Peer Review for 2026–2027 Issues',
    },
  },
];
