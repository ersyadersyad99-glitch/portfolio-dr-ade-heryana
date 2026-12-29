-- Phase 3 CMS Synchronization Migration (Strictly Non-Destructive)
-- Target: Cloudflare D1 (ade-heryana-db) ONLY
-- No DROP TABLE, No DELETE, No TRUNCATE. Preserves all existing records.
-- Note: SQLite ALTER TABLE ADD COLUMN is additive; run once on ade-heryana-db.

ALTER TABLE publications ADD COLUMN status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE publications ADD COLUMN media_id TEXT NOT NULL DEFAULT '';
ALTER TABLE publications ADD COLUMN updated_at TEXT NOT NULL DEFAULT '';

ALTER TABLE opinions ADD COLUMN status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE opinions ADD COLUMN updated_at TEXT NOT NULL DEFAULT '';

ALTER TABLE activities ADD COLUMN status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE activities ADD COLUMN media_id TEXT NOT NULL DEFAULT '';
ALTER TABLE activities ADD COLUMN updated_at TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_publications_status_year ON publications(status, year DESC);
CREATE INDEX IF NOT EXISTS idx_opinions_status_created ON opinions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_status_featured ON activities(status, featured DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_files_folder ON media_files(folder);

-- Non-destructive baseline seed (INSERT OR IGNORE preserves existing IDs & prevents duplicates)

INSERT OR IGNORE INTO publications (
  id, title_id, title_en, category_key, year, publisher_id, publisher_en,
  authors, doi_or_isbn, abstract_id, abstract_en, keywords_id_json, keywords_en_json,
  pages_id, pages_en, file_size, pdf_path, pdf_filename, external_url, featured, status
) VALUES
(
  'pub-1',
  'Future Jakarta: AI and Innovative Policy for Smart City (3rd Edition) — Book Chapter',
  'Future Jakarta: AI and Innovative Policy for Smart City (3rd Edition) — Book Chapter',
  'book', 2024,
  'Book Chapter — Kebijakan Inovatif & Kecerdasan Artifisial Kota Pintar',
  'Book Chapter — AI & Innovative Smart City Policy',
  'Dr. Ade Heryana, S.St, M.KM', 'BOOK CHAPTER · 2024',
  'Kontribusi bab buku yang mengkaji pemanfaatan kecerdasan artifisial (AI), manajemen data, dan inovasi kebijakan publik untuk memperkuat sistem kesehatan perkotaan serta tata kelola kota pintar di Jakarta.',
  'Book chapter examining artificial intelligence applications, health data governance, and innovative public policy frameworks to strengthen urban health systems and smart city governance in Jakarta.',
  '["Smart City","AI & Kebijakan Publik","Sistem Kesehatan Urban","Book Chapter"]',
  '["Smart City","AI & Public Policy","Urban Health Systems","Book Chapter"]',
  'Edisi ke-3', '3rd Edition', '1,4 MB',
  '/pdfs/Heryana_2026_Evaluasi_Kesiapan_ILP_Puskesmas.pdf',
  'Heryana_2024_Future_Jakarta_AI_Innovative_Policy.pdf', '', 1, 'published'
),
(
  'pub-2',
  'BPA Free: Perisai Keluarga dari Bahan Kimia Berbahaya',
  'BPA Free: Protecting Families from Hazardous Chemicals',
  'book', 2023,
  'Buku Kesehatan Masyarakat & Keselamatan Lingkungan',
  'Public Health & Environmental Safety Book',
  'Dr. Ade Heryana, S.St, M.KM', 'BOOK · 2023',
  'Buku edukasi dan referensi ilmiah berbasis bukti mengenai risiko paparan Bisphenol A (BPA) pada kemasan pangan, dampaknya terhadap kesehatan keluarga, serta strategi pencegahan dan kebijakan keamanan pangan.',
  'Evidence-based book exploring Bisphenol A (BPA) exposure risks in food packaging, family health implications, and practical prevention strategies alongside food safety policy.',
  '["BPA Free","Kesehatan Lingkungan","Keamanan Pangan","Kesehatan Keluarga"]',
  '["BPA Free","Environmental Health","Food Safety","Family Health"]',
  'Buku Monograf', 'Monograph Book', '4,8 MB',
  '/pdfs/Heryana_2025_Metodologi_Penelitian_Kesmas.pdf',
  'Heryana_2023_BPA_Free_Perisai_Keluarga.pdf', '', 1, 'published'
),
(
  'pub-3',
  'Kebijakan Penanggulangan Wabah Penyakit Mulut dan Kuku (PMK) & Rabies dalam Kerangka One Health',
  'Foot and Mouth Disease (FMD) & Rabies Outbreak Control Policy within the One Health Framework',
  'journal', 2026,
  'Kajian Kebijakan Kesehatan & Biosekuriti Nasional (2025–2026)',
  'National Health Policy & Biosecurity Research (2025–2026)',
  'Dr. Ade Heryana, S.St, M.KM', 'POLICY STUDY · 2025–2026',
  'Analisis kebijakan lintas sektor terhadap respons wabah zoonosis dan penyakit hewan strategis (PMK dan Rabies) di Indonesia, menekankan koordinasi lintas lembaga, surveilans terpadu, dan optimasi sistem kesiapsiagaan.',
  'Cross-sectoral policy analysis of strategic animal disease and zoonotic outbreak responses (FMD and Rabies) in Indonesia, highlighting multi-agency coordination, integrated surveillance, and preparedness system optimization.',
  '["One Health","Kebijakan Wabah","PMK","Rabies","Biosekuriti"]',
  '["One Health","Outbreak Policy","FMD","Rabies","Biosecurity"]',
  'Riset Kebijakan', 'Policy Research', '1,1 MB',
  '/pdfs/Heryana_2025_Determinan_Ketimpangan_Akses_PTM_JKN.pdf',
  'Heryana_2026_Kebijakan_Wabah_PMK_Rabies.pdf', '', 1, 'published'
),
(
  'pub-4',
  'Kesehatan Masyarakat: Teori dan Aplikasi (Bab: Kepemimpinan dan Berfikir Sistem)',
  'Public Health: Theory and Application (Chapter: Leadership and Systems Thinking)',
  'book', 2019,
  'Book Chapter — Buku Referensi Ilmu Kesehatan Masyarakat',
  'Book Chapter — Public Health Reference Textbook',
  'Dr. Ade Heryana, S.St, M.KM', 'BOOK CHAPTER · 2019',
  'Menguraikan pendekatan berpikir sistem (systems thinking) dan kepemimpinan strategis dalam mengelola kompleksitas organisasi pelayanan kesehatan serta program kesehatan masyarakat.',
  'Explores systems thinking and strategic leadership frameworks for navigating organizational complexity across healthcare institutions and public health programs.',
  '["Kepemimpinan Kesehatan","Berfikir Sistem","Sistem Kesehatan","Book Chapter"]',
  '["Health Leadership","Systems Thinking","Health Systems","Book Chapter"]',
  'Bab Buku', 'Book Chapter', '3,5 MB',
  '/pdfs/Heryana_2023_Manajemen_Sistem_Informasi_Kesehatan.pdf',
  'Heryana_2019_Kepemimpinan_dan_Berfikir_Sistem.pdf', '', 0, 'published'
),
(
  'pub-5',
  'Metodologi Penelitian Kesehatan Masyarakat (e-Book)',
  'Public Health Research Methodology (e-Book)',
  'module', 2018,
  'e-Book Ajar — Fakultas Ilmu-Ilmu Kesehatan, Universitas Esa Unggul',
  'Academic e-Book — Faculty of Health Sciences, Universitas Esa Unggul',
  'Dr. Ade Heryana, S.St, M.KM', 'E-BOOK · 2018',
  'e-Book rujukan yang banyak disitasi mahasiswa dan peneliti kesehatan masyarakat di Indonesia. Membahas penyusunan kerangka konsep, desain penelitian epidemiologi, teknik sampling, validitas instrumen, serta manajemen data riset.',
  'Widely cited academic e-Book guiding public health students and researchers in Indonesia through conceptual frameworks, epidemiological study designs, sampling techniques, instrument validity, and research data management.',
  '["Metodologi Penelitian","e-Book","Kesehatan Masyarakat","Manajemen Data"]',
  '["Research Methodology","e-Book","Public Health","Data Management"]',
  'e-Book Ajar', 'Academic e-Book', '2,6 MB',
  '/pdfs/Heryana_2024_Modul_Biostatistika_Inferensial.pdf',
  'Heryana_2018_eBook_Metodologi_Penelitian_Kesmas.pdf', '', 0, 'published'
),
(
  'pub-6',
  'Evaluasi Kebijakan Penanggulangan Wabah Covid-19 & Kedaruratan Rumah Sakit',
  'Policy Evaluation of Covid-19 Outbreak Response & Hospital Emergency Preparedness',
  'journal', 2023,
  'Kajian Manajemen Krisis & Sistem Kesehatan (2021–2023)',
  'Health Crisis Management & Systems Research (2021–2023)',
  'Dr. Ade Heryana, S.St, M.KM', 'RESEARCH · 2021–2023',
  'Sintesis temuan riset mengenai kebijakan kedaruratan rumah sakit (2021) dan strategi mitigasi wabah Covid-19 (2023) untuk memperkuat ketahanan fasilitas kesehatan menghadapi lonjakan kasus darurat.',
  'Synthesis of empirical studies on hospital emergency policy (2021) and Covid-19 outbreak response (2023) aimed at fortifying healthcare facility surge capacity and resilience.',
  '["Covid-19","Kedaruratan Rumah Sakit","Manajemen Bencana","Kebijakan Kesehatan"]',
  '["Covid-19","Hospital Emergency","Disaster Management","Health Policy"]',
  'Artikel & Kajian', 'Research Paper', '980 KB',
  '/pdfs/Heryana_2024_Tata_Kelola_Risiko_Klinis_RSUD.pdf',
  'Heryana_2023_Kebijakan_Covid19_Kedaruratan_RS.pdf', '', 0, 'published'
);

INSERT OR IGNORE INTO opinions (
  id, title_id, title_en, subtitle_id, subtitle_en, category_id, category_en,
  date_id, date_en, reading_time_id, reading_time_en, excerpt_id, excerpt_en,
  paragraphs_id_json, paragraphs_en_json, takeaways_id_json, takeaways_en_json, status
) VALUES
(
  'op-1',
  'Berfikir Sistem dan Kepemimpinan Adaptif dalam Menghadapi Krisis Kesehatan',
  'Systems Thinking and Adaptive Leadership in Navigating Health Crises',
  'Pelajaran dari penanganan wabah Covid-19, PMK, hingga Rabies menunjukkan bahwa solusi parsial tidak pernah cukup bagi sistem kesehatan yang kompleks.',
  'Lessons from Covid-19, FMD, and Rabies responses reveal that siloed interventions are never sufficient for complex health systems.',
  'Health System & Policy', 'Health System & Policy',
  '12 Oktober 2026', 'October 12, 2026', '6 menit baca', '6 min read',
  'Pengalaman di berbagai satuan tugas nasional menegaskan pentingnya pendekatan berfikir sistem (systems thinking) dan manajemen data terpadu untuk menjaga ketahanan kesehatan publik.',
  'Frontline policy experience across national task forces underscores why systems thinking and integrated data management are indispensable for public health resilience.',
  '["Setiap krisis kesehatan masyarakat selalu menguji lebih dari sekadar kapasitas fasilitas medis; ia menguji kohesi seluruh sistem.","Melalui pendekatan berfikir sistem (systems thinking), pengambil kebijakan diajak melihat keterkaitan antara kesehatan manusia, kesehatan hewan, ketahanan pangan, ekonomi daerah, hingga perilaku masyarakat."]',
  '["Every public health crisis tests far more than hospital bed capacity; it tests the cohesion of the entire governance ecosystem.","Systems thinking compels policymakers to map the interplay between human health, animal health, food security, local economies, and community behavior."]',
  '["Pendekatan berfikir sistem mencegah kebijakan parsial yang saling berbenturan.","Kolaborasi One Health dan manajemen data terpadu merupakan tulang punggung deteksi dini wabah."]',
  '["Systems thinking prevents fragmented policies from colliding during emergency deployment.","One Health collaboration and integrated data management form the backbone of early outbreak detection."]',
  'published'
),
(
  'op-2',
  'AI, Manajemen Data, dan Masa Depan Kebijakan Kesehatan Kota Pintar',
  'AI, Data Management, and the Future of Smart City Health Policy',
  'Mengoptimalkan kecerdasan artifisial dan perlindungan data pribadi untuk pelayanan kesehatan perkotaan yang lebih presisi.',
  'Harnessing artificial intelligence and personal data protection for more precise urban healthcare delivery.',
  'Data Management & AI', 'Data Management & AI',
  '24 Agustus 2026', 'August 24, 2026', '5 menit baca', '5 min read',
  'Transformasi menuju kota pintar membuka peluang besar pemanfaatan AI untuk mitigasi risiko kesehatan dan optimasi layanan.',
  'The transition toward smart cities unlocks immense potential for AI in health risk mitigation and service optimization.',
  '["Kota metropolitan seperti Jakarta menghadapi tantangan kesehatan publik yang kompleks—mulai dari polusi udara, kepadatan mobilitas, hingga penyakit tidak menular.","Tanpa standardisasi pencatatan, integrasi antar-instansi, dan tata kelola perlindungan data pribadi (PDP) yang ketat, sistem berbasis AI tidak akan menghasilkan rekomendasi kebijakan yang tepercaya."]',
  '["Metropolitan centers like Jakarta confront complex public health pressures—from air pollution and dense mobility patterns to rising non-communicable diseases.","Without standardized capture, cross-agency interoperability, and strict personal data protection (PDP), AI-enabled systems cannot produce trustworthy policy insights."]',
  '["Kualitas analitik AI kesehatan ditentukan oleh disiplin manajemen data di tingkat hulu.","Kepatuhan Perlindungan Data Pribadi (PDP) wajib melekat sejak tahap desain."]',
  '["Health AI reliability depends directly on upstream data management discipline.","Personal Data Protection (PDP) compliance must be embedded by design."]',
  'published'
),
(
  'op-3',
  'Keamanan Pangan, Lingkungan, dan Perisai Kesehatan Keluarga Modern',
  'Food Safety, Environmental Health, and Protecting Modern Families',
  'Mengapa literasi risiko bahan kimia berbahaya seperti BPA dan kualitas air minum perlu menjadi prioritas promotif-preventif.',
  'Why public literacy on chemical hazards like BPA and drinking water quality must anchor preventive health.',
  'Kesehatan Lingkungan', 'Environmental Health',
  '15 Mei 2026', 'May 15, 2026', '5 menit baca', '5 min read',
  'Paparan kronis dari bahan kimia kemasan pangan, pengelolaan limbah industri, serta kualitas air minum sehari-hari memerlukan pengawasan berbasis bukti.',
  'Chronic exposure to packaging chemicals, industrial waste, and everyday drinking water quality demands evidence-based regulation.',
  '["Di tengah kesibukan gaya hidup modern, masyarakat sering kali kurang menyadari paparan risiko lingkungan yang terjadi setiap hari.","Perspektif kesehatan masyarakat menempatkan pencegahan primer sebagai garis pertahanan paling efektif dan efisien."]',
  '["Amid fast-paced urban lifestyles, everyday environmental exposures often go unnoticed.","A public health perspective positions primary prevention as the most effective and cost-efficient line of defense."]',
  '["Pencegahan paparan kronis bahan kimia berbahaya dimulai dari literasi keluarga dan regulasi keamanan pangan."]',
  '["Preventing chronic chemical exposure starts with family health literacy and robust food safety standards."]',
  'published'
);

INSERT OR IGNORE INTO activities (
  id, title_id, title_en, category_id, category_en, period_id, period_en,
  partner_id, partner_en, description_id, description_en, status_note_id, status_note_en,
  photo_url, featured, status
) VALUES
(
  'act-1',
  'Konsultan Data Kesehatan Masyarakat & Optimasi Sistem Kesehatan',
  'Public Health Data Consulting & Health System Optimization',
  'Konsultansi', 'Advisory', '2024 – Sekarang', '2024 – Present',
  'Kemitraan Institusi Kesehatan, Riset & Organisasi Strategis',
  'Healthcare Institutions, Research & Strategic Organizations',
  'Memberikan pendampingan tata kelola dan analitik data kesehatan masyarakat, evaluasi kebijakan berbasis bukti, serta optimasi sistem layanan kesehatan.',
  'Providing advisory on public health data governance and analytics, evidence-based policy evaluation, and healthcare delivery system optimization.',
  'Konsultansi & Pendampingan Data Aktif', 'Active Data & Systems Advisory',
  '', 1, 'published'
),
(
  'act-2',
  'Pengembangan Prototipe Mitigasi Radiasi Nuklir (Nuclear Radiation Mitigation Prototype)',
  'Nuclear Radiation Mitigation Prototype Development',
  'Penelitian', 'Research', '2026', '2026',
  'Riset Terapan & Pengabdian Masyarakat — Universitas Esa Unggul',
  'Applied Research & Community Service — Universitas Esa Unggul',
  'Inisiatif riset terapan dan optimasi sistem untuk merancang prototipe protokol mitigasi serta perlindungan kesehatan masyarakat terhadap potensi risiko paparan radiasi nuklir.',
  'Applied research and system optimization initiative designing mitigation protocols and public health protection prototypes against nuclear radiation hazards.',
  'Tahap Pengembangan & Pengujian Prototipe 2026', '2026 Prototype Development & Testing Phase',
  '', 1, 'published'
),
(
  'act-3',
  'Studi Organoleptik Air Demineral (Organoleptic Study of Demineralized Water)',
  'Organoleptic Study of Demineralized Water',
  'Penelitian', 'Research', '2026', '2026',
  'Program Studi Ilmu Kesehatan Masyarakat — Universitas Esa Unggul',
  'Department of Public Health Sciences — Universitas Esa Unggul',
  'Kajian ilmiah mengenai persepsi mutu organoleptik, keamanan konsumsi, serta implikasi kesehatan masyarakat dari penggunaan air demineral di lingkungan rumah tangga.',
  'Empirical study evaluating organoleptic quality perception, consumption safety, and public health implications of demineralized drinking water.',
  'Analisis Data & Penyusunan Laporan Riset', 'Data Analysis & Research Reporting',
  '', 0, 'published'
),
(
  'act-4',
  'Kajian Kebijakan Penanggulangan Wabah PMK (Foot and Mouth Diseases Outbreak Policy)',
  'Foot and Mouth Disease (FMD) Outbreak Policy Study',
  'Penelitian & Kebijakan', 'Policy Research', '2026', '2026',
  'Kemitraan Lintas Sektor One Health & Kebencanaan',
  'Cross-Sectoral One Health & Disaster Resilience Partnership',
  'Evaluasi berkelanjutan kebijakan pengendalian wabah Penyakit Mulut dan Kuku (PMK), biosekuriti, dan dampak ekonomi-kesehatan bagi ketahanan pangan nasional.',
  'Ongoing policy evaluation of Foot and Mouth Disease (FMD) containment, biosecurity governance, and socio-economic health impacts on national food security.',
  'Kajian Kebijakan & Diseminasi Rekomendasi', 'Policy Analysis & Recommendation Dissemination',
  '', 0, 'published'
),
(
  'act-5',
  'Kepemimpinan Prodi Kesehatan Masyarakat & Komite Etik Mahasiswa',
  'Public Health Department Leadership & Student Ethics Committee',
  'Pengajaran & Tata Kelola', 'Academia & Governance', '2024 – Sekarang', '2024 – Present',
  'Fakultas Ilmu-Ilmu Kesehatan, Universitas Esa Unggul',
  'Faculty of Health Sciences, Universitas Esa Unggul',
  'Memimpin Program Studi Kesehatan Masyarakat (sejak 2025), mengampu perkuliahan Lektor (200), serta bertugas di Komite Etik Mahasiswa Universitas Esa Unggul (sejak 2024).',
  'Leading the Public Health Department (since 2025), lecturing as Lector (200), and serving on the Universitas Esa Unggul Student Ethics Committee (since 2024).',
  'Aktif Berkelanjutan', 'Active & Ongoing',
  '', 0, 'published'
),
(
  'act-6',
  'Riset Terkini: Kebijakan Wabah Rabies & Studi Efektivitas Susu Kolagen',
  'Recent Studies: Rabies Outbreak Policy & Collagen Milk Effectivity Study',
  'Penelitian & Pengabdian', 'Research & Service', '2025 – 2026', '2025 – 2026',
  'LPPM Universitas Esa Unggul & Mitra Industri/Pemerintah',
  'LPPM Universitas Esa Unggul & Institutional Partners',
  'Melanjutkan diseminasi hasil studi kebijakan penanggulangan wabah Rabies (2025) dan studi efektivitas susu kolagen (2025) dalam forum ilmiah dan pengabdian masyarakat.',
  'Disseminating empirical findings from the 2025 Rabies outbreak policy evaluation and 2025 collagen milk effectivity study across academic and public forums.',
  'Diseminasi & Publikasi Ilmiah', 'Dissemination & Scholarly Publication',
  '', 0, 'published'
);

UPDATE publications SET updated_at = COALESCE(NULLIF(created_at, ''), datetime('now')) WHERE updated_at = '';
UPDATE opinions SET updated_at = COALESCE(NULLIF(created_at, ''), datetime('now')) WHERE updated_at = '';
UPDATE activities SET updated_at = COALESCE(NULLIF(created_at, ''), datetime('now')) WHERE updated_at = '';
