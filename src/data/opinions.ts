import { OpinionArticle } from '../types/portfolio';

export const OPINIONS_LIST: OpinionArticle[] = [
  {
    id: 'op-1',
    title: {
      id: 'Mengapa Transformasi Layanan Primer Membutuhkan Lebih dari Sekadar Digitalisasi?',
      en: 'Why Primary Healthcare Transformation Requires More Than Digitalization',
    },
    subtitle: {
      id: 'Teknologi rekam medis elektronik hanya akan bermakna jika diiringi pembenahan beban kerja tenaga kesehatan dan budaya keputusan berbasis data.',
      en: 'Electronic health records only create lasting value when paired with clinical workflow redesign and an institutional culture of data-informed decisions.',
    },
    category: { id: 'Kebijakan Kesehatan', en: 'Health Policy' },
    date: { id: '14 November 2026', en: 'November 14, 2026' },
    readingTime: { id: '6 menit baca', en: '6 min read' },
    excerpt: {
      id: 'Dalam dua tahun terakhir, diskursus transformasi kesehatan kerap tereduksi menjadi sekadar pengadaan aplikasi dan integrasi platform digital. Padahal, fondasi utama layanan primer tetap bertumpu pada relasi klinis, tata kelola rujukan, dan kapasitas analisis di tingkat puskesmas.',
      en: 'Over the past two years, health transformation discourse has frequently narrowed to software procurement and platform integration. Yet the true foundation of primary care remains clinical trust, referral governance, and analytical capacity at the community clinic level.',
    },
    paragraphs: {
      id: [
        'Dalam dua tahun terakhir, diskursus transformasi kesehatan di Indonesia kerap tereduksi menjadi sekadar pengadaan aplikasi, perangkat keras, dan integrasi platform digital. Upaya standardisasi data melalui ekosistem nasional tentu merupakan lompatan penting yang patut diapresiasi. Namun, pengalaman empiris di lapangan memperlihatkan satu pelajaran mendasar: digitalisasi tidak otomatis memperbaiki mutu pelayanan apabila proses bisnis di baliknya masih terfragmentasi.',
        'Di banyak fasilitas kesehatan tingkat pertama, tenaga kesehatan masih menghadapi beban pelaporan berganda. Alih-alih mempercepat pelayanan preventif dan promotif, sistem informasi yang tidak dirancang mengikuti alur kerja klinis justru berisiko menyita waktu interaksi antara petugas dan pasien. Di sinilah pendekatan manajemen pelayanan kesehatan perlu mengambil peran lebih kuat sebelum solusi teknologi diterapkan secara massal.',
        'Integrasi Layanan Primer (ILP) yang mengusung pendekatan siklus hidup menuntut perubahan paradigma dari layanan yang reaktif menjadi proaktif berbasis wilayah. Untuk mewujudkannya, data yang terkumpul setiap hari di puskesmas dan posyandu tidak boleh berhenti sebagai laporan administratif ke tingkat dinas. Data tersebut harus dikembalikan kepada tim layanan dalam bentuk umpan balik yang mudah dibaca untuk mendeteksi kelompok rentan secara dini.',
        'Pada akhirnya, keberhasilan transformasi kesehatan masyarakat tidak diukur dari seberapa canggih arsitektur teknologinya, melainkan dari sejauh mana teknologi tersebut memampukan tenaga kesehatan mengambil keputusan yang lebih tepat, adil, dan manusiawi bagi masyarakat yang dilayaninya.',
      ],
      en: [
        'Over the past two years, Indonesia’s health transformation conversation has frequently been reduced to software procurement, hardware rollouts, and platform integration. Standardizing health records across a national ecosystem is undeniably a landmark step. Yet empirical evidence from the field underscores a foundational truth: digitalization alone cannot elevate care quality when underlying clinical workflows remain fragmented.',
        'Across many primary care facilities, clinicians still contend with duplicative reporting mandates. Rather than accelerating preventive and promotive care, poorly aligned information systems risk consuming precious consultation minutes between clinicians and patients. Health service management must therefore precede large-scale technological deployment.',
        'Primary Care Integration (ILP), anchored in a life-cycle care model, demands a cultural shift from reactive treatment toward proactive, area-based population stewardship. Daily data captured at community health centers must not end as static administrative reports; it must loop back to frontline teams as actionable intelligence to identify high-risk households early.',
        'Ultimately, the success of public health transformation is measured not by architectural sophistication, but by how effectively technology empowers healthcare workers to make more accurate, equitable, and humane decisions for the communities they serve.',
      ],
    },
    keyTakeaways: {
      id: [
        'Digitalisasi harus menyederhanakan alur kerja klinis, bukan menambah beban pelaporan administratif.',
        'Penguatan literasi data bagi kepala puskesmas dan koordinator program sama pentingnya dengan infrastruktur TI.',
        'Keberhasilan ILP bergantung pada umpan balik data berbasis wilayah yang dapat ditindaklanjuti secara cepat.',
      ],
      en: [
        'Digitalization must simplify clinical workflows rather than multiply administrative reporting burdens.',
        'Building data literacy among clinic directors and program leads is as vital as IT infrastructure.',
        'Primary Care Integration succeeds when community-level data loops back rapidly to frontline teams.',
      ],
    },
  },
  {
    id: 'op-2',
    title: {
      id: 'Membaca Angka Epidemiologi dengan Nalar Kritis di Era Banjir Informasi',
      en: 'Reading Epidemiological Figures Critically in an Age of Information Overload',
    },
    subtitle: {
      id: 'Perbedaan antara korelasi statistik dan kausalitas klinis sering kali kabur dalam pemberitaan kesehatan publik.',
      en: 'The boundary between statistical correlation and clinical causality is increasingly blurred in public health media.',
    },
    category: { id: 'Epidemiologi & Riset', en: 'Epidemiology & Research' },
    date: { id: '28 September 2026', en: 'September 28, 2026' },
    readingTime: { id: '5 menit baca', en: '5 min read' },
    excerpt: {
      id: 'Angka prevalensi, risiko relatif, dan nilai signifikansi statistik semakin akrab muncul di ruang publik. Namun tanpa pemahaman konteks desain penelitian, angka yang tampak ilmiah dapat dengan mudah memicu salah tafsir kebijakan maupun kepanikan masyarakat.',
      en: 'Prevalence rates, relative risk, and p-values appear daily in public discourse. Without grounding in study design, authoritative-looking numbers can easily trigger flawed policy interpretations or unwarranted public anxiety.',
    },
    paragraphs: {
      id: [
        'Salah satu perubahan positif pascapandemi adalah meningkatnya minat publik dan jurnalis terhadap data epidemiologi. Istilah seperti insidensi, prevalensi, hingga nilai p-value tidak lagi hanya berputar di ruang kuliah atau jurnal akademis, melainkan turut mewarnai perdebatan kebijakan sehari-hari.',
        'Meski demikian, literasi statistik yang belum merata sering memunculkan jebakan interpretasi. Sebuah studi potong lintang (cross-sectional) yang hanya memotret hubungan dua variabel dalam satu titik waktu kerap dikutip seolah-olah membuktikan hubungan sebab-akibat yang mutlak. Demikian pula, signifikansi statistik pada sampel berukuran sangat besar belum tentu berarti memiliki signifikansi klinis atau dampak kesehatan masyarakat yang bermakna.',
        'Sebagai akademisi kesehatan masyarakat, kita memiliki tanggung jawab ganda: menjaga ketepatan metodologi di ruang penelitian, sekaligus mengomunikasikan keterbatasan studi secara jujur kepada publik. Transparansi mengenai interval kepercayaan, potensi bias seleksi, dan variabel perancu justru akan memperkuat kepercayaan masyarakat terhadap sains.',
        'Membangun nalar kritis terhadap data kesehatan adalah investasi jangka panjang. Ketika pengambil kebijakan dan masyarakat mampu membedakan bukti ilmiah yang kokoh dari sekadar klaim sensasional, intervensi kesehatan publik akan berdiri di atas fondasi yang jauh lebih rasional.',
      ],
      en: [
        'One encouraging post-pandemic legacy is heightened public and journalistic interest in epidemiological metrics. Concepts such as incidence, prevalence, and p-values now regularly inform mainstream policy debates rather than staying confined to lecture halls.',
        'Nevertheless, uneven statistical literacy invites recurring traps. A cross-sectional study capturing a single snapshot in time is routinely cited as definitive causal proof. Likewise, statistical significance achieved through massive sample sizes does not automatically translate into meaningful clinical or population-level impact.',
        'As public health scholars, we carry a dual mandate: upholding rigorous methodology in research while communicating study limitations candidly to the public. Transparency regarding confidence intervals, selection bias, and confounding factors strengthens—rather than weakens—civic trust in science.',
        'Cultivating critical numeracy around health evidence is a generational investment. When policymakers and citizens alike can distinguish robust evidence from sensational claims, public health interventions rest on far steadier ground.',
      ],
    },
    keyTakeaways: {
      id: [
        'Desain penelitian menentukan batas klaim yang sah—korelasi pada studi potong lintang bukanlah bukti kausalitas.',
        'Signifikansi statistik (p-value) perlu selalu dibaca berdampingan dengan besaran efek dan relevansi klinis.',
        'Komunikasi sains yang jujur tentang keterbatasan riset justru meningkatkan kepercayaan publik.',
      ],
      en: [
        'Study design defines legitimate inference—cross-sectional correlation does not establish causality.',
        'Statistical significance must always be interpreted alongside effect size and clinical relevance.',
        'Candid communication of research limitations deepens long-term public trust in science.',
      ],
    },
  },
  {
    id: 'op-3',
    title: {
      id: 'Menjaga Relevansi Riset Kampus bagi Pengambilan Keputusan Daerah',
      en: 'Bridging University Scholarship and Regional Health Policymaking',
    },
    subtitle: {
      id: 'Menjembatani jarak antara publikasi di jurnal bereputasi dengan kebutuhan mendesak dinas kesehatan kabupaten dan kota.',
      en: 'Closing the gap between peer-reviewed journals and the urgent operational realities of district health offices.',
    },
    category: { id: 'Pendidikan Tinggi', en: 'Higher Education' },
    date: { id: '09 Juli 2026', en: 'July 9, 2026' },
    readingTime: { id: '7 menit baca', en: '7 min read' },
    excerpt: {
      id: 'Ribuan skripsi, tesis, dan artikel ilmiah kesehatan masyarakat diproduksi setiap tahun. Pertanyaan reflektifnya: seberapa banyak dari temuan tersebut yang benar-benar dibaca dan dimanfaatkan oleh pemangku kepentingan di daerah?',
      en: 'Thousands of public health theses and journal articles are published every year. The reflective question remains: how much of this scholarship actually reaches and shapes decisions at the regional level?',
    },
    paragraphs: {
      id: [
        'Setiap tahun, perguruan tinggi kesehatan masyarakat di seluruh Indonesia menghasilkan ribuan karya ilmiah yang mengangkat persoalan nyata di lapangan—mulai dari determinan stunting, kepatuhan pengobatan tuberkulosis, hingga efisiensi pembiayaan rumah sakit daerah. Namun tidak sedikit dari kekayaan pengetahuan itu berhenti di rak repositori atau sekadar memenuhi indikator kinerja publikasi.',
        'Kesenjangan antara dunia akademik dan birokrasi kesehatan umumnya bukan disebabkan oleh rendahnya kualitas penelitian, melainkan perbedaan ritme dan bahasa. Pengambil keputusan di daerah membutuhkan sintesis bukti yang ringkas, kontekstual dengan anggaran lokal, serta tersedia tepat waktu menjelang siklus perencanaan. Sementara itu, format artikel jurnal cenderung panjang dan berfokus pada debat teoretis.',
        'Salah satu jembatan paling efektif adalah membudayakan penyusunan risalah kebijakan (policy brief) dan forum diseminasi dua arah sejak tahap perancangan penelitian. Melibatkan dinas kesehatan dan pengelola fasilitas layanan sejak perumusan pertanyaan riset akan memastikan bahwa variabel yang diteliti benar-benar menjawab kebuntuan operasional di lapangan.',
        'Perguruan tinggi kesehatan masyarakat akan mencapai marwah tertingginya ketika keunggulan akademis berjalan beriringan dengan dampak sosial yang terukur—menjadikan kampus sebagai mitra strategis pembangunan kesehatan daerah.',
      ],
      en: [
        'Every year, schools of public health across Indonesia produce thousands of studies addressing pressing realities—from childhood stunting and tuberculosis adherence to regional hospital financing efficiency. Yet too much of this intellectual capital remains archived in institutional repositories.',
        'The divide between academia and health governance rarely stems from weak research quality; rather, it reflects differing rhythms and languages. Regional decision-makers require concise evidence syntheses aligned with local fiscal cycles, whereas academic papers are structured around extended theoretical discourse.',
        'One of the most effective bridges is institutionalizing two-page policy briefs and co-designed dissemination forums from the outset of every study. Engaging district health offices when framing research questions ensures findings directly resolve operational bottlenecks.',
        'Public health academia fulfills its highest calling when scholarly rigor walks hand in hand with measurable societal impact—positioning universities as trusted strategic partners in regional health development.',
      ],
    },
    keyTakeaways: {
      id: [
        'Pelibatan pemangku kepentingan sejak perumusan masalah riset meningkatkan peluang adopsi kebijakan.',
        'Setiap penelitian terapan idealnya didampingi ringkasan kebijakan (policy brief) dua halaman yang aplikatif.',
        'Kemitraan jangka panjang kampus dan dinas kesehatan menciptakan ekosistem kebijakan berbasis bukti.',
      ],
      en: [
        'Co-designing research questions with local stakeholders dramatically improves policy adoption.',
        'Every applied health study should be accompanied by an actionable two-page policy brief.',
        'Sustained university–government partnerships cultivate resilient evidence-based policymaking.',
      ],
    },
  },
  {
    id: 'op-4',
    title: {
      id: 'Beban Ganda Penyakit Tidak Menular dan Tantangan Pembiayaan JKN Jangka Panjang',
      en: 'The Rising Burden of Non-Communicable Diseases and Long-Term JKN Sustainability',
    },
    subtitle: {
      id: 'Menggeser pusat gravitasi pembiayaan dari kuratif berbiaya tinggi menuju deteksi dini yang konsisten.',
      en: 'Shifting the fiscal center of gravity from high-cost curative care toward consistent early detection.',
    },
    category: { id: 'Ekonomi Kesehatan', en: 'Health Economics' },
    date: { id: '18 April 2026', en: 'April 18, 2026' },
    readingTime: { id: '6 menit baca', en: '6 min read' },
    excerpt: {
      id: 'Peningkatan klaim penyakit katastropik seperti jantung, gagal ginjal, dan stroke memberi sinyal jelas bahwa keberlanjutan jaminan kesehatan nasional sangat ditentukan oleh keberhasilan hulu di bidang promotif dan preventif.',
      en: 'Rising catastrophic claims for cardiovascular disease, chronic kidney failure, and stroke signal that national health insurance sustainability hinges on upstream preventive effectiveness.',
    },
    paragraphs: {
      id: [
        'Struktur beban penyakit di Indonesia telah bergeser secara nyata menuju dominasi Penyakit Tidak Menular (PTM). Konsekuensi fiskalnya terlihat langsung pada proporsi pembiayaan Jaminan Kesehatan Nasional yang terserap untuk penanganan penyakit katastropik di fasilitas kesehatan rujukan tingkat lanjutan.',
        'Mengandalkan penyesuaian iuran atau efisiensi tarif rumah sakit semata tidak akan cukup untuk menjaga keseimbangan dana jaminan dalam jangka panjang. Solusi strukturalnya menuntut penguatan investasi pada skrining berkala, pengendalian faktor risiko metabolik, serta keberlanjutan terapi pasien kronis di layanan primer.',
        'Kebijakan lintas sektor—termasuk tata kota yang mendukung aktivitas fisik, regulasi pangan tinggi gula-garam-lemak, dan edukasi kesehatan berbasis komunitas—merupakan bagian tak terpisahkan dari ekonomi kesehatan modern. Setiap rupiah yang diinvestasikan untuk pencegahan hari ini adalah penghematan besar bagi ketahanan sistem kesehatan dekade mendatang.',
      ],
      en: [
        'Indonesia’s epidemiological profile has shifted decisively toward Non-Communicable Diseases (NCDs). The fiscal impact is visible in the growing share of National Health Insurance expenditure absorbed by catastrophic care at tertiary referral hospitals.',
        'Relying solely on premium adjustments or hospital tariff controls will not secure long-term actuarial balance. Structural sustainability demands sustained investment in periodic screening, metabolic risk control, and uninterrupted chronic care management at the primary level.',
        'Cross-sectoral policy—spanning walkable urban design, nutrition labeling and sugar-salt-fat regulation, and community health education—is integral to modern health economics. Every rupiah invested in upstream prevention today safeguards health system resilience for decades to come.',
      ],
    },
    keyTakeaways: {
      id: [
        'Keberlanjutan finansial JKN sangat bergantung pada pengendalian faktor risiko PTM di hulu.',
        'Deteksi dini harus diikuti sistem rujuk balik dan pemantauan kepatuhan terapi yang konsisten.',
        'Intervensi ekonomi kesehatan memerlukan sinergi lintas sektor di luar kementerian kesehatan.',
      ],
      en: [
        'Long-term JKN fiscal health depends on upstream NCD risk-factor prevention.',
        'Early screening must be paired with seamless back-referral and chronic adherence monitoring.',
        'Modern health economics requires cross-ministerial policy alignment beyond healthcare alone.',
      ],
    },
  },
];
