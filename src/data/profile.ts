import {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProfileMeta,
  StatItem,
} from '../types/portfolio';

export const PROFILE_META: ProfileMeta = {
  name: 'Dr. Ade Heryana, S.St, M.KM',
  shortName: 'Dr. Ade Heryana',
  credentials: 'S.St, M.KM',
  eyebrow: {
    id: 'Akademisi · Peneliti · Kesehatan Masyarakat',
    en: 'Academic · Researcher · Public Health',
  },
  tagline: {
    id: 'Pakar Manajemen Pelayanan Kesehatan, Epidemiologi Terapan & Kebijakan Publik',
    en: 'Specialist in Healthcare Management, Applied Epidemiology & Health Policy',
  },
  affiliation: {
    id: 'Program Studi Kesehatan Masyarakat — Fakultas Ilmu-Ilmu Kesehatan',
    en: 'Department of Public Health — Faculty of Health Sciences',
  },
  bio: {
    id: 'Dosen dan peneliti di bidang Ilmu Kesehatan Masyarakat dengan fokus kajian pada manajemen pelayanan kesehatan, epidemiologi terapan, biostatistika, serta metodologi penelitian kesehatan berbasis bukti di Indonesia.',
    en: 'University lecturer and public health researcher focusing on healthcare service management, applied epidemiology, biostatistics, and evidence-based health research methodology across Indonesia.',
  },
  extendedBio: {
    id: 'Berpengalaman lebih dari 16 tahun dalam pengajaran perguruan tinggi, penyusunan kebijakan kesehatan daerah, serta pendampingan riset operasional rumah sakit dan puskesmas. Aktif menulis buku ajar, modul metodologi penelitian, dan esai kebijakan publik untuk menjembatani temuan ilmiah dengan praktik layanan kesehatan.',
    en: 'With over 16 years of experience spanning higher education, regional health policy formulation, and operational research advisory for hospitals and primary care clinics, he actively authors textbooks, research methodology modules, and policy essays that bridge empirical scholarship with healthcare delivery.',
  },
  location: {
    id: 'Jakarta, Indonesia',
    en: 'Jakarta, Indonesia',
  },
  roleBadge: {
    id: 'Lektor Kepala · Kesehatan Masyarakat',
    en: 'Associate Professor · Public Health',
  },
  email: 'ade.heryana@akademik-kesmas.ac.id',
  officeHours: {
    id: 'Senin – Jumat, 09.00 – 16.00 WIB (dengan janji temu)',
    en: 'Monday – Friday, 09:00 – 16:00 WIB (by appointment)',
  },
  portraitUrl: '/portrait-ade-heryana.jpg',
  portraitAlt: {
    id: 'Potret studio resmi Dr. Ade Heryana, S.St, M.KM mengenakan jas gelap dan dasi merah marun',
    en: 'Official editorial studio portrait of Dr. Ade Heryana, S.St, M.KM in a dark suit and burgundy tie',
  },
  expertise: {
    id: [
      'Manajemen & Kebijakan Kesehatan',
      'Biostatistika & Metodologi Penelitian',
      'Epidemiologi Penyakit Tidak Menular',
      'Manajemen Mutu Rumah Sakit',
      'Sistem Informasi Kesehatan',
    ],
    en: [
      'Health Management & Policy',
      'Biostatistics & Research Methodology',
      'Non-Communicable Disease Epidemiology',
      'Hospital Quality Governance',
      'Health Information Systems',
    ],
  },
  academicLinks: [
    {
      label: 'Google Scholar',
      handle: { id: 'h-index 14 · 1.240+ Sitasi', en: 'h-index 14 · 1,240+ Citations' },
      url: 'https://scholar.google.com',
      type: 'scholar',
    },
    {
      label: 'SINTA Kemdikbudristek',
      handle: { id: 'SINTA Score Overall 1.482', en: 'SINTA Overall Score 1,482' },
      url: 'https://sinta.kemdikbud.go.id',
      type: 'sinta',
    },
    {
      label: 'ORCID iD',
      handle: { id: '0000-0002-7491-382X', en: '0000-0002-7491-382X' },
      url: 'https://orcid.org',
      type: 'orcid',
    },
    {
      label: 'LinkedIn',
      handle: { id: 'linkedin.com/in/ade-heryana-mkm', en: 'linkedin.com/in/ade-heryana-mkm' },
      url: 'https://linkedin.com',
      type: 'linkedin',
    },
    {
      label: 'Email',
      handle: {
        id: 'ade.heryana@akademik-kesmas.ac.id',
        en: 'ade.heryana@akademik-kesmas.ac.id',
      },
      url: 'mailto:ade.heryana@akademik-kesmas.ac.id',
      type: 'email',
    },
  ],
};

export const QUICK_STATS: StatItem[] = [
  {
    value: '16+',
    label: { id: 'Tahun Pengalaman', en: 'Years of Experience' },
    sublabel: { id: 'Akademik, Riset & Konsultansi', en: 'Academia, Research & Advisory' },
  },
  {
    value: '48',
    label: { id: 'Publikasi Jurnal & Buku', en: 'Journals & Books' },
    sublabel: { id: 'Nasional Terakreditasi & Internasional', en: 'Accredited National & International' },
  },
  {
    value: '5',
    label: { id: 'Kegiatan Aktif', en: 'Active Initiatives' },
    sublabel: { id: 'Penelitian, Pengajaran & Pengabdian', en: 'Research, Teaching & Advisory' },
  },
  {
    value: '1.240+',
    label: { id: 'Sitasi Ilmiah', en: 'Scholarly Citations' },
    sublabel: { id: 'Terindeks Google Scholar & SINTA', en: 'Indexed in Google Scholar & SINTA' },
  },
];

export const EDUCATION_LIST: EducationItem[] = [
  {
    id: 'edu-s3',
    degree: {
      id: 'Doktor (S3) Ilmu Kesehatan Masyarakat',
      en: 'Doctor of Philosophy (Ph.D.) in Public Health',
    },
    field: {
      id: 'Peminatan Manajemen & Kebijakan Pelayanan Kesehatan',
      en: 'Concentration in Healthcare Management & Policy',
    },
    institution: {
      id: 'Fakultas Kesehatan Masyarakat, Universitas Indonesia',
      en: 'Faculty of Public Health, Universitas Indonesia',
    },
    period: '2018 – 2022',
    dissertation: {
      id: 'Disertasi: Model Tata Kelola Mutu Terpadu dan Ketahanan Sistem Pelayanan Kesehatan Primer pada Era Transformasi Digital.',
      en: 'Dissertation: Integrated Quality Governance Model and Primary Healthcare System Resilience in the Era of Digital Transformation.',
    },
    honors: {
      id: 'Lulus dengan Predikat Sangat Memuaskan',
      en: 'Graduated with High Distinction',
    },
  },
  {
    id: 'edu-s2',
    degree: {
      id: 'Magister Kesehatan Masyarakat (M.KM)',
      en: 'Master of Public Health (M.KM / MPH)',
    },
    field: {
      id: 'Peminatan Administrasi & Kebijakan Kesehatan (AKK)',
      en: 'Concentration in Health Administration & Policy',
    },
    institution: {
      id: 'Fakultas Kesehatan Masyarakat, Universitas Indonesia',
      en: 'Faculty of Public Health, Universitas Indonesia',
    },
    period: '2011 – 2013',
    dissertation: {
      id: 'Tesis: Analisis Efisiensi Pembiayaan dan Kinerja Unit Rawat Jalan Rumah Sakit Umum Daerah pada Skema Jaminan Kesehatan.',
      en: 'Thesis: Financing Efficiency and Outpatient Unit Performance Analysis of Regional Public Hospitals under National Health Insurance.',
    },
  },
  {
    id: 'edu-s1',
    degree: {
      id: 'Sarjana Sains Terapan (S.St)',
      en: 'Bachelor of Applied Science (S.St)',
    },
    field: {
      id: 'Manajemen Informasi Kesehatan & Rekam Medis',
      en: 'Health Information Management & Medical Records',
    },
    institution: {
      id: 'Politeknik Kesehatan Kemenkes / Universitas Esa Unggul',
      en: 'Health Polytechnic of MoH / Universitas Esa Unggul',
    },
    period: '2004 – 2008',
    honors: {
      id: 'Lulusan Terbaik Program Studi',
      en: 'Valedictorian — Top Academic Graduate',
    },
  },
];

export const EXPERIENCE_LIST: ExperienceItem[] = [
  {
    id: 'exp-1',
    role: {
      id: 'Dosen Tetap & Lektor Kepala',
      en: 'Tenured Lecturer & Associate Professor',
    },
    institution: {
      id: 'Program Studi Kesehatan Masyarakat, Fakultas Ilmu-Ilmu Kesehatan',
      en: 'Department of Public Health, Faculty of Health Sciences',
    },
    period: { id: '2014 – Sekarang', en: '2014 – Present' },
    type: { id: 'Akademik', en: 'Academic' },
    description: {
      id: 'Mengampu mata kuliah Metodologi Penelitian Kesehatan, Biostatistika Inferensial, Manajemen Mutu Pelayanan Kesehatan, serta membimbing skripsi, tesis, dan hibah penelitian dosen.',
      en: 'Teaches Health Research Methodology, Inferential Biostatistics, and Healthcare Quality Management while supervising undergraduate/graduate theses and national research grants.',
    },
  },
  {
    id: 'exp-2',
    role: {
      id: 'Ketua Pusat Kajian Kebijakan & Manajemen Kesehatan (PKKMK)',
      en: 'Chair, Center for Health Policy & Management Studies (PKKMK)',
    },
    institution: {
      id: 'Lembaga Penelitian dan Pengabdian Masyarakat (LPPM)',
      en: 'Institute for Research and Community Service (LPPM)',
    },
    period: { id: '2022 – Sekarang', en: '2022 – Present' },
    type: { id: 'Kepemimpinan Riset', en: 'Research Leadership' },
    description: {
      id: 'Memimpin tim peneliti multidisiplin dalam kajian evaluasi program JKN, kesiapan transformasi layanan primer (ILP), serta pendampingan akreditasi rumah sakit daerah.',
      en: 'Leads multidisciplinary research teams evaluating National Health Insurance (JKN) delivery, Primary Care Integration (ILP) readiness, and regional hospital accreditation.',
    },
  },
  {
    id: 'exp-3',
    role: {
      id: 'Tenaga Ahli & Konsultan Evaluasi Program Kesehatan',
      en: 'Senior Advisor & Health Program Evaluation Consultant',
    },
    institution: {
      id: 'Kemitraan Dinas Kesehatan Daerah & Lembaga Riset Nasional',
      en: 'Regional Health Offices & National Research Partnerships',
    },
    period: { id: '2019 – Sekarang', en: '2019 – Present' },
    type: { id: 'Konsultansi', en: 'Advisory' },
    description: {
      id: 'Menyusun naskah akademik rencana strategis kesehatan daerah, audit sistem pelaporan epidemiologi, dan penguatan kapasitas analisis data kesehatan bagi tenaga puskesmas.',
      en: 'Authors academic policy manuscripts for regional health strategic plans, audits epidemiological reporting systems, and builds health data literacy among primary care teams.',
    },
  },
  {
    id: 'exp-4',
    role: {
      id: 'Koordinator Pengelola Jurnal Ilmiah Kesehatan Masyarakat',
      en: 'Managing Editor, Journal of Public Health Science',
    },
    institution: {
      id: 'Unit Publikasi Ilmiah Fakultas Ilmu-Ilmu Kesehatan',
      en: 'Scientific Publication Unit, Faculty of Health Sciences',
    },
    period: { id: '2016 – 2021', en: '2016 – 2021' },
    type: { id: 'Editorial', en: 'Editorial' },
    description: {
      id: 'Mengarahkan proses telaah sejawat (peer-review), tata kelola etika publikasi, hingga mengantarkan jurnal meraih akreditasi nasional SINTA 2.',
      en: 'Directed double-blind peer review workflows and publication ethics governance, guiding the journal to national SINTA 2 accreditation.',
    },
  },
  {
    id: 'exp-5',
    role: {
      id: 'Analis Sistem Informasi & Rekam Medis',
      en: 'Health Information Systems & Medical Records Analyst',
    },
    institution: {
      id: 'Rumah Sakit Umum Rujukan Regional Jakarta',
      en: 'Jakarta Regional Referral General Hospital',
    },
    period: { id: '2008 – 2013', en: '2008 – 2013' },
    type: { id: 'Praktisi', en: 'Clinical Operations' },
    description: {
      id: 'Bertanggung jawab atas standarisasi pelaporan morbiditas rumah sakit, integrasi data klaim pelayanan, dan analisis indikator kinerja pelayanan (BOR, ALOS, TOI).',
      en: 'Oversaw hospital morbidity reporting standardization, service claim data integration, and clinical utilization KPI analytics (BOR, ALOS, TOI).',
    },
  },
];

export const CERTIFICATION_LIST: CertificationItem[] = [
  {
    id: 'cert-1',
    title: {
      id: 'Sertifikasi Pendidik Profesional (Serdos)',
      en: 'National Certified Higher Education Lecturer (Serdos)',
    },
    issuer: {
      id: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI',
      en: 'Ministry of Education, Culture, Research, and Technology (Indonesia)',
    },
    year: '2017',
    credentialCode: 'SERDOS-KESMAS',
  },
  {
    id: 'cert-2',
    title: {
      id: 'Certified Healthcare Quality & Patient Safety Auditor',
      en: 'Certified Healthcare Quality & Patient Safety Auditor',
    },
    issuer: {
      id: 'Komite Mutu & Keselamatan Pasien Indonesia',
      en: 'Indonesian Healthcare Quality & Patient Safety Committee',
    },
    year: '2023',
    credentialCode: 'CHQ-2023-418',
  },
  {
    id: 'cert-3',
    title: {
      id: 'Good Clinical & Epidemiological Research Practice (GCP)',
      en: 'Good Clinical & Epidemiological Research Practice (GCP)',
    },
    issuer: {
      id: 'WHO Tropical Disease Research / SEAMEO',
      en: 'WHO Tropical Disease Research / SEAMEO',
    },
    year: '2022',
    credentialCode: 'WHO-GCP-089',
  },
  {
    id: 'cert-4',
    title: {
      id: 'Pelatihan Biostatistika Lanjut & Pemodelan Regresi dengan R',
      en: 'Advanced Biostatistics & Regression Modeling in R',
    },
    issuer: {
      id: 'Pusat Biostatistika & Informatika Kesehatan UI',
      en: 'Center for Biostatistics & Health Informatics, Universitas Indonesia',
    },
    year: '2021',
  },
  {
    id: 'cert-5',
    title: {
      id: 'Reviewer Nasional Jurnal Ilmiah Terakreditasi (ARJUNA)',
      en: 'National Accredited Scientific Journal Peer Reviewer (ARJUNA)',
    },
    issuer: {
      id: 'Direktorat Riset, Teknologi, dan Pengabdian Masyarakat',
      en: 'Directorate of Research, Technology, and Community Service',
    },
    year: '2020',
  },
  {
    id: 'cert-6',
    title: {
      id: 'Health Systems Strengthening & Implementation Research',
      en: 'Health Systems Strengthening & Implementation Research',
    },
    issuer: {
      id: 'Alliance for Health Policy and Systems Research',
      en: 'Alliance for Health Policy and Systems Research',
    },
    year: '2024',
  },
];

export const AWARD_LIST: AwardItem[] = [
  {
    id: 'awd-1',
    year: '2025',
    title: {
      id: 'Peneliti Terbaik Bidang Ilmu Kesehatan & Kebijakan Publik',
      en: 'Distinguished Researcher in Health Sciences & Public Policy',
    },
    institution: {
      id: 'Anugerah Riset dan Inovasi Perguruan Tinggi',
      en: 'Higher Education Research & Innovation Awards',
    },
    description: {
      id: 'Diberikan atas kontribusi riset terapan mengenai ketahanan sistem layanan primer dan publikasi bereputasi tinggi sepanjang periode 2023–2025.',
      en: 'Awarded for applied scholarship on primary healthcare resilience and high-impact peer-reviewed publications during 2023–2025.',
    },
  },
  {
    id: 'awd-2',
    year: '2024',
    title: {
      id: 'Hibah Penelitian Terapan Unggulan Nasional (DRTPM)',
      en: 'National Competitive Applied Research Grant (DRTPM)',
    },
    institution: {
      id: 'Kemdikbudristek Republik Indonesia',
      en: 'Ministry of Education, Culture, Research, and Technology',
    },
    description: {
      id: 'Ketua peneliti terpilih untuk pengembangan instrumen pengukuran literasi data kesehatan pada fasilitas kesehatan tingkat pertama.',
      en: 'Principal Investigator selected to develop a validated health data literacy assessment instrument for primary healthcare facilities.',
    },
  },
  {
    id: 'awd-3',
    year: '2022',
    title: {
      id: 'Buku Ajar Kesehatan Masyarakat Paling Banyak Diunduh',
      en: 'Most Downloaded Public Health Academic Textbook',
    },
    institution: {
      id: 'Repositori Ilmiah & Asosiasi Institusi Pendidikan Kesmas',
      en: 'Academic Repository & Association of Indonesian Public Health Schools',
    },
    description: {
      id: 'Modul dan buku ajar "Metodologi Penelitian Kesehatan Kuantitatif & Kualitatif" menjadi rujukan utama mahasiswa dan peneliti muda lintas universitas.',
      en: 'Textbooks and modules on Quantitative & Qualitative Health Research Methodology became a primary reference for students and early-career researchers nationwide.',
    },
  },
  {
    id: 'awd-4',
    year: '2020',
    title: {
      id: 'Best Paper Award — Konferensi Nasional Kesehatan Masyarakat',
      en: 'Best Paper Award — National Public Health Conference',
    },
    institution: {
      id: 'Ikatan Ahli Kesehatan Masyarakat Indonesia (IAKMI)',
      en: 'Indonesian Public Health Association (IAKMI)',
    },
    description: {
      id: 'Karya ilmiah terbaik kategori Manajemen Pelayanan Kesehatan atas kajian adaptasi layanan telemedicine di rumah sakit daerah.',
      en: 'Recognized as Best Paper in Healthcare Management for an empirical study on telemedicine adoption in regional public hospitals.',
    },
  },
];
