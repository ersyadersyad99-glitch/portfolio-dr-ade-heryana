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
  navSubtitle: {
    id: 'Akademisi - Peneliti - Konsultan Kesehatan Masyarakat',
    en: 'Academic - Researcher - Public Health Consultant',
  },
  eyebrow: {
    id: 'Akademisi · Peneliti · Konsultan Kesehatan Masyarakat',
    en: 'Academic · Researcher · Public Health Consultant',
  },
  tagline: {
    id: 'Ketua Program Studi Kesehatan Masyarakat Universitas Esa Unggul · Konsultan Data Kesehatan Masyarakat',
    en: 'Head of Public Health Department, Universitas Esa Unggul · Public Health Data Consultant',
  },
  affiliation: {
    id: 'Program Studi Ilmu Kesehatan Masyarakat — Universitas Esa Unggul',
    en: 'Department of Public Health Sciences — Universitas Esa Unggul',
  },
  bio: {
    id: 'Akademisi (Lektor 200), peneliti, dan konsultan kesehatan masyarakat dengan kepakaran di bidang Manajemen Pelayanan Kesehatan, Kebijakan Kesehatan, Sistem Kesehatan, Manajemen Data, serta Optimasi Sistem.',
    en: 'Academic (Lector 200), researcher, and public health consultant specializing in Healthcare Management, Health Policy, Health Systems, Data Management, and System Optimization.',
  },
  extendedBio: {
    id: 'Menggabungkan pengalaman lebih dari tiga dekade lintas industri farmasi, diagnostik laboratorium, organisasi masyarakat sipil, penanganan kebencanaan nasional (BNPB), konsultansi data kesehatan masyarakat, hingga kepemimpinan akademik di Universitas Esa Unggul. Berkomitmen menjembatani riset kesehatan masyarakat berbasis data dengan kebijakan publik yang adaptif.',
    en: 'Bringing over three decades of cross-sector experience spanning the pharmaceutical industry, clinical diagnostics, civil society programs, national disaster task forces (BNPB), public health data consulting, and academic leadership at Universitas Esa Unggul. Committed to bridging data-driven public health research with resilient public policy.',
  },
  location: {
    id: 'Jakarta, Indonesia',
    en: 'Jakarta, Indonesia',
  },
  roleBadge: {
    id: 'Lektor (200) · Universitas Esa Unggul',
    en: 'Lector (200) · Universitas Esa Unggul',
  },
  email: 'heryana@esaunggul.ac.id',
  officeHours: {
    id: 'Senin – Jumat, 09.00 – 16.00 WIB (dengan janji temu)',
    en: 'Monday – Friday, 09:00 – 16:00 WIB (by appointment)',
  },
  portraitUrl: '/portrait-ade-heryana.jpg',
  portraitAlt: {
    id: 'Potret studio resmi Dr. Ade Heryana, S.St, M.KM mengenakan jas gelap dan dasi merah marun',
    en: 'Official editorial studio portrait of Dr. Ade Heryana, S.St, M.KM in a dark suit and burgundy tie',
  },
  portraitSlides: [
    {
      src: '/portrait-ade-heryana.jpg',
      alt: {
        id: 'Potret studio resmi Dr. Ade Heryana, S.St, M.KM mengenakan jas gelap dan dasi merah marun',
        en: 'Official editorial studio portrait of Dr. Ade Heryana, S.St, M.KM in a dark suit and burgundy tie',
      },
      objectPosition: '50% 15%',
    },
    {
      src: '/portrait-ade-heryana-2.jpg',
      alt: {
        id: 'Potret akademik Dr. Ade Heryana, S.St, M.KM mengenakan blazer hitam sambil membawa laptop',
        en: 'Academic portrait of Dr. Ade Heryana, S.St, M.KM wearing a black blazer holding a laptop',
      },
      objectPosition: '50% 20%',
    },
  ],
  expertise: {
    id: [
      'Manajemen Pelayanan Kesehatan',
      'Kebijakan Kesehatan',
      'Sistem Kesehatan',
      'Manajemen Data Kesehatan',
      'Optimasi Sistem',
    ],
    en: [
      'Healthcare Management',
      'Health Policy',
      'Health System',
      'Data Management',
      'System Optimization',
    ],
  },
  academicLinks: [
    {
      label: 'Google Scholar',
      handle: {
        id: '2.416 Sitasi · h-index 19 · i10-index 45',
        en: '2,416 Citations · h-index 19 · i10-index 45',
      },
      url: 'https://scholar.google.co.id/citations?user=hZlegOEAAAAJ&hl=en',
      type: 'scholar',
    },
    {
      label: 'ResearchGate',
      handle: {
        id: 'Score 5.294 · 794 Sitasi · h-index 13',
        en: 'Score 5,294 · 794 Citations · h-index 13',
      },
      url: 'https://www.researchgate.net/profile/Ade-Heryana',
      type: 'orcid',
    },
    {
      label: 'SINTA Kemdiktisaintek',
      handle: {
        id: 'Score Overall 1.090 · Score 3Yr 308',
        en: 'Overall Score 1,090 · 3Yr Score 308',
      },
      url: 'https://sinta.kemdiktisaintek.go.id/authors/profile/6007426',
      type: 'sinta',
    },
    {
      label: 'Email Resmi',
      handle: {
        id: 'heryana@esaunggul.ac.id',
        en: 'heryana@esaunggul.ac.id',
      },
      url: 'mailto:heryana@esaunggul.ac.id',
      type: 'email',
    },
  ],
  socialLinks: [
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/adeheryana',
      url: 'https://www.linkedin.com/in/adeheryana',
      platform: 'linkedin',
    },
    {
      label: 'Instagram',
      handle: '@ade.heryana',
      url: 'https://www.instagram.com/ade.heryana/',
      platform: 'instagram',
    },
    {
      label: 'Facebook',
      handle: 'facebook.com/ade.heryana',
      url: 'https://www.facebook.com/ade.heryana/',
      platform: 'facebook',
    },
  ],
};

export const QUICK_STATS: StatItem[] = [
  {
    value: '30+',
    label: { id: 'Tahun Pengalaman', en: 'Years of Experience' },
    sublabel: {
      id: 'Industri, Kesehatan, Akademik & Konsultansi',
      en: 'Industry, Healthcare, Academia & Advisory',
    },
  },
  {
    value: '2.416',
    label: { id: 'Sitasi Google Scholar', en: 'Google Scholar Citations' },
    sublabel: {
      id: 'h-index 19 · i10-index 45',
      en: 'h-index 19 · i10-index 45',
    },
  },
  {
    value: '1.090',
    label: { id: 'SINTA Score Overall', en: 'SINTA Overall Score' },
    sublabel: {
      id: 'SINTA Score 3Yr: 308',
      en: 'SINTA 3Yr Score: 308',
    },
  },
  {
    value: '5.294',
    label: { id: 'ResearchGate Score', en: 'ResearchGate Score' },
    sublabel: {
      id: '794 Sitasi · h-index 13',
      en: '794 Citations · h-index 13',
    },
  },
  {
    value: '230+',
    label: { id: 'Publikasi & Karya Ilmiah', en: 'Publications & Works' },
    sublabel: {
      id: 'Artikel, Buku & Modul (ResearchGate & Scholar)',
      en: 'Articles, Books & Modules (ResearchGate & Scholar)',
    },
  },
];

export const EDUCATION_LIST: EducationItem[] = [
  {
    id: 'edu-s3',
    degree: {
      id: 'Doktor (S3) Ilmu Kesehatan Masyarakat',
      en: 'Doctoral Degree (Ph.D.) in Public Health Sciences',
    },
    field: {
      id: 'Ilmu Kesehatan Masyarakat (Public Health Sciences)',
      en: 'Public Health Sciences',
    },
    institution: {
      id: 'Universitas Indonesia',
      en: 'Universitas Indonesia',
    },
    period: '2024',
  },
  {
    id: 'edu-s2',
    degree: {
      id: 'Magister Kesehatan Masyarakat (M.KM)',
      en: 'Master Degree (M.KM) in Public Health Science',
    },
    field: {
      id: 'Ilmu Kesehatan Masyarakat (Public Health Science)',
      en: 'Public Health Science',
    },
    institution: {
      id: 'Universitas Indonesia',
      en: 'Universitas Indonesia',
    },
    period: '2015',
  },
  {
    id: 'edu-s1',
    degree: {
      id: 'Sarjana Sains Terapan (S.St)',
      en: 'Undergraduate Degree (S.St) in Industrial Engineering & Management',
    },
    field: {
      id: 'Teknik & Manajemen Industri (Industrial Engineering & Management)',
      en: 'Industrial Engineering & Management',
    },
    institution: {
      id: 'Politeknik STMI Jakarta, Kementerian Perindustrian RI',
      en: 'Politeknik STMI Jakarta, Ministry of Industry (Kemenperin RI)',
    },
    period: '1999',
  },
];

export const EXPERIENCE_LIST: ExperienceItem[] = [
  {
    id: 'exp-1',
    role: {
      id: 'Konsultan Data Kesehatan Masyarakat',
      en: 'Public Health Data Consultant',
    },
    institution: {
      id: 'Konsultansi Manajemen Data, Analitik & Optimasi Sistem Kesehatan',
      en: 'Health Data Management, Analytics & System Optimization Advisory',
    },
    period: { id: '2024 – Sekarang', en: '2024 – Present' },
    type: { id: 'Konsultansi', en: 'Consulting' },
    description: {
      id: 'Mendampingi institusi kesehatan, organisasi, dan proyek strategis dalam tata kelola data kesehatan masyarakat, analitik epidemiologi, serta optimasi sistem pengambilan keputusan berbasis bukti.',
      en: 'Advising healthcare institutions, organizations, and strategic projects on public health data governance, epidemiological analytics, and evidence-based decision system optimization.',
    },
  },
  {
    id: 'exp-2',
    role: {
      id: 'Ketua Program Studi Kesehatan Masyarakat (Head of Public Health Department)',
      en: 'Head of Public Health Department',
    },
    institution: {
      id: 'Universitas Esa Unggul',
      en: 'Universitas Esa Unggul',
    },
    period: { id: '2025 – Sekarang', en: '2025 – Present' },
    type: { id: 'Kepemimpinan Akademik', en: 'Academic Leadership' },
    description: {
      id: 'Memimpin tata kelola akademik, pengembangan kurikulum berbasis kompetensi kesehatan masyarakat, penjaminan mutu, dan kolaborasi riset Program Studi Kesehatan Masyarakat.',
      en: 'Leads academic governance, competency-based public health curriculum innovation, quality assurance, and institutional research partnerships.',
    },
  },
  {
    id: 'exp-3',
    role: {
      id: 'Komite Etik Mahasiswa (Student Ethics Committee)',
      en: 'Student Ethics Committee',
    },
    institution: {
      id: 'Universitas Esa Unggul',
      en: 'Universitas Esa Unggul',
    },
    period: { id: '2024 – Sekarang', en: '2024 – Present' },
    type: { id: 'Tata Kelola Kampus', en: 'University Governance' },
    description: {
      id: 'Mengawal integritas akademik, etika kemahasiswaan, serta standar perilaku ilmiah di lingkungan Universitas Esa Unggul.',
      en: 'Upholds academic integrity, student ethics governance, and scholarly conduct standards at Universitas Esa Unggul.',
    },
  },
  {
    id: 'exp-4',
    role: {
      id: 'Satgas Penanganan Rabies, PMK & Covid-19 (Task Force)',
      en: 'Rabies (2024), FMD (2023) & Covid-19 (2020) Task Force',
    },
    institution: {
      id: 'Badan Nasional Penanggulangan Bencana (BNPB)',
      en: 'National Agency for Disaster Management (BNPB)',
    },
    period: { id: '2020 – 2024', en: '2020 – 2024' },
    type: { id: 'Penanggulangan Krisis', en: 'Crisis Response' },
    description: {
      id: 'Terlibat aktif sebagai tim pakar dan satuan tugas nasional dalam analisis kebijakan, manajemen data epidemiologi, dan mitigasi wabah Covid-19 (2020), Penyakit Mulut dan Kuku/PMK (2023), serta Rabies (2024).',
      en: 'Served on national disaster task forces providing policy analysis, epidemiological data management, and outbreak mitigation for Covid-19 (2020), Foot and Mouth Disease/FMD (2023), and Rabies (2024).',
    },
  },
  {
    id: 'exp-5',
    role: {
      id: 'Project Consultant & Data Analytic Consultant',
      en: 'Project Consultant & Data Analytic Consultant',
    },
    institution: {
      id: 'Sterna Nusantara & Insurin Adhiraya',
      en: 'Sterna Nusantara & Insurin Adhiraya',
    },
    period: { id: '2024', en: '2024' },
    type: { id: 'Konsultansi', en: 'Consulting' },
    description: {
      id: 'Memberikan layanan konsultansi proyek strategis bagi Sterna Nusantara serta konsultansi analitik dan manajemen data bagi Insurin Adhiraya.',
      en: 'Delivered strategic project advisory for Sterna Nusantara and data analytics & management consulting for Insurin Adhiraya.',
    },
  },
  {
    id: 'exp-6',
    role: {
      id: 'Dosen Ilmu Kesehatan Masyarakat (Lektor 200)',
      en: 'Public Health Lecturer (Lector 200)',
    },
    institution: {
      id: 'Universitas Esa Unggul',
      en: 'Universitas Esa Unggul',
    },
    period: { id: '2016 – Sekarang', en: '2016 – Present' },
    type: { id: 'Akademik', en: 'Academic' },
    description: {
      id: 'Mengajar mata kuliah manajemen pelayanan kesehatan, kebijakan kesehatan, metodologi penelitian, dan manajemen data; membimbing riset dan publikasi ilmiah mahasiswa.',
      en: 'Lectures on healthcare management, health policy, research methodology, and data management while supervising student research and scholarly publishing.',
    },
  },
  {
    id: 'exp-7',
    role: {
      id: 'Marketing Manager & Program Development',
      en: 'Marketing Manager & Program Development',
    },
    institution: {
      id: 'Klinik Asma & Alergi Dr. Indrajana (2015) · Yayasan Jakarta Plus Centre / LSM HIV/AIDS (2014)',
      en: 'Dr. Indrajana Asthma & Allergy Clinic (2015) · Jakarta Plus Centre Foundation / HIV/AIDS NGO (2014)',
    },
    period: { id: '2014 – 2015', en: '2014 – 2015' },
    type: { id: 'Manajemen Layanan & LSM', en: 'Healthcare & NGO' },
    description: {
      id: 'Memimpin strategi pemasaran layanan klinik spesialis serta merancang pengembangan program intervensi kesehatan masyarakat pada organisasi masyarakat sipil HIV/AIDS.',
      en: 'Led specialist clinic marketing strategy and designed public health intervention programs for an HIV/AIDS civil society organization.',
    },
  },
  {
    id: 'exp-8',
    role: {
      id: 'Branch Manager, Regional Manager & Pharmacy Manager',
      en: 'Branch Manager, Regional Manager & Pharmacy Manager',
    },
    institution: {
      id: 'PT Cito Diagnostik Utama / Lab. Cito (2010) · Apotik Sabang Jakarta (2006)',
      en: 'PT Cito Diagnostik Utama / Lab. Cito (2010) · Apotik Sabang Jakarta (2006)',
    },
    period: { id: '2006 – 2013', en: '2006 – 2013' },
    type: { id: 'Manajemen Operasional', en: 'Healthcare Operations' },
    description: {
      id: 'Mengelola operasional cabang dan wilayah jaringan laboratorium diagnostik klinis serta manajemen operasional farmasi ritel di Jakarta.',
      en: 'Directed branch and regional operations for a clinical diagnostic laboratory network and managed retail pharmacy operations in Jakarta.',
    },
  },
  {
    id: 'exp-9',
    role: {
      id: 'Logistic & Sales Supervisor · QC Inspector',
      en: 'Logistic & Sales Supervisor · QC Inspector',
    },
    institution: {
      id: 'PT Tunggal Sila Farma (1998) · PT Kalbe Farma (1993)',
      en: 'PT Tunggal Sila Farma (1998) · PT Kalbe Farma (1993)',
    },
    period: { id: '1993 – 2005', en: '1993 – 2005' },
    type: { id: 'Industri Farmasi', en: 'Pharmaceutical Industry' },
    description: {
      id: 'Membangun fondasi kuat di sistem mutu manufaktur farmasi (Quality Control), manajemen rantai pasok logistik, serta supervisi penjualan farmasi nasional.',
      en: 'Built deep foundations in pharmaceutical manufacturing quality control, logistics supply chain supervision, and national pharmaceutical sales.',
    },
  },
];

export const CERTIFICATION_LIST: CertificationItem[] = [
  {
    id: 'cert-1',
    title: { id: 'Tuberculosis Control', en: 'Tuberculosis Control' },
    issuer: { id: 'IAKMI – PPTI', en: 'IAKMI – PPTI' },
    year: '2025',
  },
  {
    id: 'cert-2',
    title: { id: 'Industrial Waste Management', en: 'Industrial Waste Management' },
    issuer: {
      id: 'Badan Nasional Sertifikasi Profesi (BNSP)',
      en: 'National Professional Certification Agency (BNSP)',
    },
    year: '2024',
  },
  {
    id: 'cert-3',
    title: { id: 'Personal Data Protection (PDP)', en: 'Personal Data Protection (PDP)' },
    issuer: { id: 'Osnova', en: 'Osnova' },
    year: '2024',
  },
  {
    id: 'cert-4',
    title: { id: 'Certified Risk Associate', en: 'Certified Risk Associate' },
    issuer: {
      id: 'Badan Nasional Sertifikasi Profesi (BNSP)',
      en: 'National Professional Certification Agency (BNSP)',
    },
    year: '2023',
  },
  {
    id: 'cert-5',
    title: { id: 'Biosafety Resilience', en: 'Biosafety Resilience' },
    issuer: { id: 'INDOHUN (Indonesia One Health University Network)', en: 'INDOHUN' },
    year: '2023',
  },
  {
    id: 'cert-6',
    title: { id: 'Air Pollution Threat', en: 'Air Pollution Threat' },
    issuer: { id: 'Universitas Esa Unggul', en: 'Universitas Esa Unggul' },
    year: '2023',
  },
  {
    id: 'cert-7',
    title: { id: 'Imported Animal Biosecurity Policy', en: 'Imported Animal Biosecurity Policy' },
    issuer: { id: 'Badan Karantina Indonesia (Barantin)', en: 'Indonesian Quarantine Agency (Barantin)' },
    year: '2023',
  },
  {
    id: 'cert-8',
    title: { id: 'FMD Outbreak: After-Action Review', en: 'FMD Outbreak: After-Action Review' },
    issuer: { id: 'Kementerian Pertanian RI (Kementan)', en: 'Ministry of Agriculture (Kementan)' },
    year: '2023',
  },
  {
    id: 'cert-9',
    title: {
      id: 'Economic Impact of Strategic Animal Diseases',
      en: 'Economic Impact of Strategic Animal Diseases',
    },
    issuer: {
      id: 'Kementerian Koordinator Bidang Perekonomian',
      en: 'Coordinating Ministry for Economic Affairs (Kemenko Ekonomi)',
    },
    year: '2023',
  },
  {
    id: 'cert-10',
    title: {
      id: 'AI to Accelerate Mitigation COVID-19 Pandemic',
      en: 'AI to Accelerate Mitigation COVID-19 Pandemic',
    },
    issuer: { id: 'APEC & BRIN', en: 'APEC & National Research and Innovation Agency (BRIN)' },
    year: '2023',
  },
  {
    id: 'cert-11',
    title: {
      id: 'Sustainable Resilience Disaster Management',
      en: 'Sustainable Resilience Disaster Management',
    },
    issuer: { id: 'Badan Nasional Penanggulangan Bencana (BNPB)', en: 'BNPB' },
    year: '2023',
  },
];

export const AWARD_LIST: AwardItem[] = [
  {
    id: 'awd-1',
    year: '2026',
    title: {
      id: 'Rekognisi Dampak Ilmiah Tinggi — Google Scholar (2.416 Sitasi, h-index 19)',
      en: 'High Scholarly Impact — Google Scholar (2,416 Citations, h-index 19)',
    },
    institution: {
      id: 'Google Scholar · i10-index 45',
      en: 'Google Scholar · i10-index 45',
    },
    description: {
      id: 'Karya tulis di bidang metodologi penelitian kesehatan masyarakat, manajemen pelayanan kesehatan, dan kebijakan penanggulangan wabah telah disitasi lebih dari 2.400 kali secara nasional dan internasional.',
      en: 'Published scholarship in public health research methodology, healthcare management, and outbreak policy has garnered over 2,400 citations nationwide and internationally.',
    },
  },
  {
    id: 'awd-2',
    year: '2024',
    title: {
      id: 'Kontribusi Tim Pakar & Satgas Penanganan Wabah Nasional (BNPB)',
      en: 'National Outbreak Task Force Contribution (BNPB)',
    },
    institution: {
      id: 'Badan Nasional Penanggulangan Bencana (Covid-19, PMK & Rabies)',
      en: 'National Agency for Disaster Management (Covid-19, FMD & Rabies)',
    },
    description: {
      id: 'Dipercaya memperkuat analisis kebijakan, manajemen data epidemiologi, dan mitigasi risiko pada rangkaian penugasan Satgas Covid-19 (2020), PMK (2023), dan Rabies (2024) di BNPB.',
      en: 'Entrusted to strengthen policy analysis, epidemiological data management, and risk mitigation across consecutive national task forces for Covid-19 (2020), FMD (2023), and Rabies (2024) at BNPB.',
    },
  },
  {
    id: 'awd-3',
    year: '2026',
    title: {
      id: 'ResearchGate Score 5.294 & SINTA Score Overall 1.090',
      en: 'ResearchGate Score 5,294 & SINTA Overall Score 1,090',
    },
    institution: {
      id: 'ResearchGate (h-index 13, 794 Sitasi) & SINTA Kemdiktisaintek (3Yr: 308)',
      en: 'ResearchGate (h-index 13, 794 Citations) & SINTA (3Yr Score: 308)',
    },
    description: {
      id: 'Konsistensi produktivitas riset dan diseminasi ilmu kesehatan masyarakat terbuka yang terindeks kuat pada platform kolaborasi ilmiah nasional maupun global.',
      en: 'Sustained research productivity and open public health knowledge dissemination strongly indexed across national and international scholarly platforms.',
    },
  },
  {
    id: 'awd-4',
    year: '2025',
    title: {
      id: 'Amanah Ketua Program Studi Kesehatan Masyarakat',
      en: 'Appointed Head of Public Health Department',
    },
    institution: {
      id: 'Fakultas Ilmu-Ilmu Kesehatan, Universitas Esa Unggul',
      en: 'Faculty of Health Sciences, Universitas Esa Unggul',
    },
    description: {
      id: 'Memimpin pengembangan akademik, peningkatan akreditasi, dan sinergi riset terapan Program Studi Ilmu Kesehatan Masyarakat Universitas Esa Unggul.',
      en: 'Leading academic excellence, accreditation advancement, and applied public health research collaboration at Universitas Esa Unggul.',
    },
  },
];
