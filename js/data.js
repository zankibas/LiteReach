/**
 * LiteReach - Data Core & Mock Academic Repository
 * Digital Gateway to Academic Reference Services
 */

const LITEREACH_DATA = {
  demoUsers: [],

  librarians: [
    {
      id: "LIB-001",
      name: "Zanki Nashuha",
      role: "Pustakawan Referensi",
      specialty: "Strategi Penelusuran Literatur, Boolean Search & DOAJ",
      status: "Tersedia Online",
      schedule: "Senin - Jumat, 08.00 - 16.00 WIB",
      avatarInitials: "ZN",
      rating: null,
      totalSessions: 0
    },
    {
      id: "LIB-002",
      name: "Fidelya Malika",
      role: "Pustakawan Referensi",
      specialty: "Konsultasi Referensi, GARUDA, PubMed & DDS",
      status: "Tersedia Online",
      schedule: "Senin - Jumat, 08.00 - 16.00 WIB",
      avatarInitials: "FM",
      rating: null,
      totalSessions: 0
    }
  ],

  articles: [
    {
      id: "ART-101",
      title: "Transformasi Layanan Referensi Digital di Perpustakaan Perguruan Tinggi Era Pasca-Pandemi",
      authors: "Nurhaliza, S., & Pratama, R. A.",
      year: 2025,
      journal: "Jurnal Kajian Informasi & Perpustakaan",
      volume: "13",
      issue: "2",
      pages: "145-162",
      docType: "Artikel Jurnal",
      database: "GARUDA",
      doi: "10.24198/jkip.v13i2.48210",
      url: "https://garuda.kemdikbud.go.id/",
      abstract: "Penelitian ini menganalisis efektivitas layanan referensi virtual berbasis pendampingan daring dalam meningkatkan literasi informasi mahasiswa tingkat akhir, meliputi penelusuran database berbayar dan verifikasi etika pengutipan.",
      keywords: ["referensi digital", "literasi informasi", "perpustakaan akademik", "pendampingan daring"]
    },
    {
      id: "ART-102",
      title: "Boolean Search Strategies in Systematic Literature Reviews: A Practical Framework",
      authors: "Williams, K. J., & Chen, L.",
      year: 2024,
      journal: "Journal of Academic Librarianship",
      volume: "50",
      issue: "3",
      pages: "102845",
      docType: "Artikel Jurnal",
      database: "ScienceDirect",
      doi: "10.1016/j.acalib.2024.102845",
      url: "https://www.sciencedirect.com/",
      abstract: "Evaluasi penggunaan operator logika AND, OR, dan NOT dalam mengoptimalkan presisi dan recall pada basis data ilmiah internasional untuk peninjauan pustaka sistematis.",
      keywords: ["boolean operators", "systematic literature review", "information retrieval", "precision and recall"]
    },
    {
      id: "ART-103",
      title: "Open Access Repositories and Ethical Document Delivery Services in Academic Libraries",
      authors: "Santoso, B., & Putri, M. D.",
      year: 2026,
      journal: "Library Philosophy and Practice",
      volume: "18",
      issue: "1",
      pages: "412-428",
      docType: "Artikel Jurnal",
      database: "DOAJ",
      doi: "10.3390/lpp20260412",
      url: "https://doaj.org/",
      abstract: "Kajian kepatuhan hak cipta dan lisensi Creative Commons dalam pelaksanaan layanan pengiriman dokumen elektronik antarperpustakaan (Document Delivery Services / DDS).",
      keywords: ["open access", "document delivery", "copyright compliance", "creative commons"]
    },
    {
      id: "ART-104",
      title: "Evaluating Health Information Literacy Using PubMed Medical Subject Headings (MeSH)",
      authors: "Hidayat, T., & Rahman, F.",
      year: 2023,
      journal: "Indonesian Journal of Health Information",
      volume: "11",
      issue: "4",
      pages: "210-224",
      docType: "Prosiding",
      database: "PubMed",
      doi: "10.1093/jamia/ocad112",
      url: "https://pubmed.ncbi.nlm.nih.gov/",
      abstract: "Panduan praktis pemanfaatan kosakata terkendali MeSH (Medical Subject Headings) untuk menelusuri literatur klinis dan kesehatan masyarakat secara akurat dan komprehensif.",
      keywords: ["pubmed", "mesh", "health information", "controlled vocabulary"]
    },
    {
      id: "ART-105",
      title: "Peran Pustakawan Referensi dalam Pendampingan Penulisan Tugas Akhir Mahasiswa",
      authors: "Kusuma, W. A.",
      year: 2024,
      journal: "Repositori Tesis & Disertasi Nasional",
      volume: "8",
      issue: "2",
      pages: "88-104",
      docType: "Tesis / Disertasi",
      database: "ProQuest",
      doi: "10.1108/RSR-08-2024-0091",
      url: "https://www.proquest.com/",
      abstract: "Studi kasus mengenai peran konsultasi referensi terjadwal dalam membantu mahasiswa menemukan dan mengevaluasi sumber informasi untuk penelitian akademik.",
      keywords: ["pustakawan referensi", "tugas akhir", "penelusuran literatur", "konsultasi referensi"]
    },
    {
      id: "ART-106",
      title: "Pemanfaatan Google Scholar dan CRAAP Test untuk Evaluasi Sumber Akademik",
      authors: "Maharani, D., & Nugroho, S.",
      year: 2025,
      journal: "Berkala Ilmu Perpustakaan dan Informasi",
      volume: "21",
      issue: "1",
      pages: "99-115",
      docType: "Buku / Bab Buku",
      database: "Google Scholar",
      doi: "10.22146/bip.v21i1.9921",
      url: "https://scholar.google.com/",
      abstract: "Menguraikan metode evaluasi kredibilitas sumber terbuka melalui kriteria Currency, Relevance, Authority, Accuracy, dan Purpose untuk menghindari sitasi jurnal predator.",
      keywords: ["google scholar", "craap test", "evaluasi sumber", "predatory journals"]
    },
    {
      id: "ART-107",
      title: "Artificial Intelligence in Academic Reference Services: Opportunities and Challenges",
      authors: "Rahardjo, M., & Zhao, X.",
      year: 2026,
      journal: "IEEE Transactions on Learning Technologies",
      volume: "19",
      issue: "1",
      pages: "55-69",
      docType: "Artikel Jurnal",
      database: "IEEE",
      doi: "10.1109/TLT.2025.3344120",
      url: "https://ieeexplore.ieee.org/",
      abstract: "Analisis integrasi sistem Retrieval-Augmented Generation (RAG) dan asisten virtual cerdas dalam meja referensi digital perpustakaan universitas kelas dunia.",
      keywords: ["artificial intelligence", "reference services", "ieee", "rag", "digital library"]
    },
    {
      id: "ART-108",
      title: "Bibliometric Analysis of Digital Library Research Output in Scopus Database (2015-2025)",
      authors: "Siregar, A. M., & Setiawan, I.",
      year: 2025,
      journal: "Scientometrics & Information Studies",
      volume: "128",
      issue: "4",
      pages: "2201-2224",
      docType: "Artikel Jurnal",
      database: "Scopus",
      doi: "10.1007/s11192-025-04981-x",
      url: "https://www.scopus.com/",
      abstract: "Pemetaan bibliometrik tren topik riset perpustakaan digital, kolaborasi internasional, dan kata kunci terpopuler menggunakan VOSviewer dan basis data Scopus.",
      keywords: ["bibliometrics", "scopus", "vosviewer", "digital library", "research trend"]
    }
  ],

  databases: [
    { name: "Google Scholar", url: "https://scholar.google.com/", access: "Indeks Gratis (Sebagian Teks Penuh Berbayar)", desc: "Mesin pencari literatur ilmiah lintas disiplin ilmu terbesar dunia." },
    { name: "DOAJ", url: "https://doaj.org/", access: "Open Access (Gratis)", desc: "Direktori jurnal akses terbuka terkurasi berkualitas tinggi tanpa paywall." },
    { name: "GARUDA", url: "https://garuda.kemdikbud.go.id/", access: "Akses Terbuka Nasional", desc: "Garba Rujukan Digital jurnal ilmiah, prosiding & konferensi Indonesia terakreditasi SINTA." },
    { name: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/", access: "Indeks Gratis (Teks Penuh Tergantung Penerbit)", desc: "Basis data utama literatur biomedis, kedokteran dan ilmu kesehatan NCBI." },
    { name: "ScienceDirect", url: "https://www.sciencedirect.com/", access: "Langganan Institusi / Sebagian Open Access", desc: "Platform jurnal peer-reviewed terbitan Elsevier bidang sains dan teknologi." },
    { name: "ProQuest", url: "https://www.proquest.com/", access: "Langganan Institusi / Kampus", desc: "Koleksi jurnal internasional, disertasi, dan tesis multidisiplin terkemuka." },
    { name: "Scopus", url: "https://www.scopus.com/", access: "Langganan Institusi", desc: "Basis data abstrak dan sitasi literatur ilmiah peer-reviewed Elsevier." },
    { name: "IEEE Xplore", url: "https://ieeexplore.ieee.org/", access: "Langganan Institusi / Open Access", desc: "Pusat publikasi terkemuka bidang teknik elektro, ilmu komputer, dan elektronika." }
  ],

  guides: [
    {
      id: "guide-db",
      category: "Tutorial Akses Database",
      title: "Cara Mengakses Database Langganan Kampus dari Luar Jaringan",
      summary: "Langkah-langkah mengakses ProQuest, Scopus, dan ScienceDirect secara jarak jauh menggunakan akun SSO atau VPN institusi.",
      steps: [
        "Buka portal perpustakaan menggunakan akun SSO / NIM mahasiswa aktif.",
        "Pilih menu E-Resources lalu pilih database tujuan (misalnya ScienceDirect atau ProQuest).",
        "Jika berada di luar jaringan kampus, aktifkan fasilitas Remote Xs atau EZProxy yang disediakan universitas.",
        "Gunakan fitur pencarian lanjutan (Advanced Search) untuk membatasi tahun terbit dan jenis artikel peer-reviewed.",
        "Jika artikel terkunci (paywall), salin DOI artikel tersebut dan ajukan melalui layanan Permintaan Dokumen (DDS) di LiteReach."
      ]
    },
    {
      id: "guide-search",
      category: "Strategi Penelusuran Literatur",
      title: "Menyusun Kata Kunci Efektif dengan Metode PICO & Sinonim",
      summary: "Teknik memecah topik penelitian menjadi konsep utama (Population, Intervention, Comparison, Outcome) agar hasil penelusuran presisi.",
      steps: [
        "Identifikasi 2-3 konsep utama dari judul atau rumusan masalah penelitian Anda.",
        "Daftar sinonim dalam bahasa Indonesia dan bahasa Inggris untuk setiap konsep (misal: 'mahasiswa' / 'undergraduate students').",
        "Gunakan tanda kutip ganda (\"...\") untuk mencari frasa eksak, contoh: \"digital reference service\".",
        "Gunakan tanda bintang (*) untuk truncation/pemenggalan kata, contoh: librar* untuk mencari library, librarian, libraries.",
        "Evaluasi 20 hasil teratas dan catat kata kunci subjek yang muncul pada artikel relevan."
      ]
    },
    {
      id: "guide-boolean",
      category: "Penggunaan Boolean Operators",
      title: "Menguasai Operator AND, OR, dan NOT dalam Pencarian",
      summary: "Panduan menggabungkan atau mengecualikan kata kunci untuk menyaring ribuan hasil pencarian di database akademik.",
      steps: [
        "AND (Mempersempit): Menampilkan artikel yang memuat SEMUA kata kunci. Contoh: perpustakaan AND \"literasi digital\".",
        "OR (Memperluas): Menampilkan artikel yang memuat SALAH SATU kata kunci/sinonim. Contoh: mahasiswa OR \"pemustaka\".",
        "NOT (Mengecualikan): Menghilangkan topik yang tidak diinginkan. Contoh: referensi NOT komersial.",
        "Gunakan tanda kurung untuk kombinasi kompleks: (perpustakaan OR library) AND (\"referensi digital\" OR \"virtual reference\")."
      ]
    },
    {
      id: "guide-eval",
      category: "Cara Mengevaluasi Sumber Informasi",
      title: "Menerapkan Metode CRAAP Test untuk Kredibilitas Akademik",
      summary: "Menilai kelayakan jurnal atau situs web sebagai sumber informasi melalui 5 kriteria evaluasi.",
      steps: [
        "Currency (Kebaruan): Periksa tahun publikasi (idealnya 5 tahun terakhir untuk sains dan teknologi).",
        "Relevance (Relevansi): Pastikan kedalaman pembahasan sesuai untuk tingkat akademik sarjana/pascasarjana, bukan sekadar blog populer.",
        "Authority (Otoritas): Periksa latar belakang penulis, afiliasi perguruan tinggi/lembaga riset, dan proses peer-review jurnal.",
        "Accuracy (Akurasi): Pastikan klaim didukung data empiris, metodologi jelas, dan daftar pustaka yang dapat ditelusuri.",
        "Purpose (Tujuan): Pastikan tujuan penulisan murni diseminasi ilmu pengetahuan dan bebas dari kepentingan komersial/politik tersembunyi."
      ]
    },
    {
      id: "guide-faq",
      category: "FAQ Layanan Referensi Digital",
      title: "Pertanyaan yang Sering Diajukan Pemustaka LiteReach",
      summary: "Jawaban cepat seputar batas permintaan dokumen, hak cipta, dan jadwal pustakawan referensi.",
      steps: [
        "Apakah semua artikel berbayar bisa diminta utuh? Pengiriman mematuhi hukum hak cipta (fair use maksimal 1 bab buku atau 1 artikel jurnal untuk riset pribadi non-komersial).",
        "Berapa lama proses Permintaan Dokumen (DDS)? Waktu pemrosesan bergantung pada ketersediaan dokumen dan ketentuan lisensi.",
        "Apakah saya harus menyalakan kamera saat konsultasi? Tidak wajib; pemustaka bebas memilih mode Chat, Video Call, atau Screen Sharing sesuai kenyamanan.",
        "Bagaimana cara mengunduh bukti riwayat layanan? Buka menu Riwayat Layanan dan gunakan tombol 'Ekspor ke CSV' atau 'Cetak Riwayat'."
      ]
    }
  ]
};

/**
 * Initialize persistent storage if empty
 */
function initLiteReachStorage() {
  const storedUsers = JSON.parse(localStorage.getItem('lr_users') || '[]');
  LITEREACH_DATA.demoUsers.forEach(demo => {
    const index = storedUsers.findIndex(u => u.id === demo.id || u.email === demo.email);
    if (index >= 0) storedUsers[index] = { ...storedUsers[index], ...demo };
    else storedUsers.push(demo);
  });
  localStorage.setItem('lr_users', JSON.stringify(storedUsers));
  if (!localStorage.getItem('lr_doc_requests')) {
    const initialDocs = [
      {
        id: "REQ-2026-101",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        title: "Digital Library Reference Services in Southeast Asia",
        author: "Tan, M. L.",
        doi: "10.1108/JD-04-2025-0088",
        reason: "Referensi tinjauan pustaka Bab 2 Skripsi tentang layanan referensi virtual.",
        fileName: "catatan_topik_bab2.pdf",
        status: "Tersedia",
        librarianNote: "Dokumen berhasil ditemukan melalui konsorsium FPPTI. File digital siap diunduh untuk keperluan riset pribadi.",
        deliverableReady: true,
        downloadUrl: "#",
        createdAt: "10 Nov 2026, 10:45"
      },
      {
        id: "REQ-2026-102",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        title: "Artificial Intelligence in Academic Reference Services: Opportunities and Challenges",
        author: "Rahardjo, M., & Zhao, X.",
        doi: "10.1109/TLT.2025.3344120",
        reason: "Tugas mata kuliah Sistem Temu Kembali Informasi tingkat lanjut.",
        fileName: "abstrak_tugas.docx",
        status: "Sedang Diproses",
        librarianNote: "Sedang diverifikasi ketersediaan lisensi melalui IEEE Xplore konsorsium perpustakaan.",
        deliverableReady: false,
        downloadUrl: null,
        createdAt: "14 Nov 2026, 09:15"
      }
    ];
    localStorage.setItem('lr_doc_requests', JSON.stringify(initialDocs));
  }
  if (!localStorage.getItem('lr_consultations')) {
    const initialConsults = [
      {
        id: "CNS-2026-01",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        librarianName: "Zanki Nashuha",
        topic: "Strategi Pencarian Boolean & Literatur",
        method: "Chat",
        schedule: "2026-11-16 10:00",
        notes: "Butuh bantuan menyusun kata kunci Boolean di ScienceDirect dan GARUDA.",
        status: "Terjadwal",
        createdAt: "12 Nov 2026, 14:30"
      },
      {
        id: "CNS-2026-02",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        librarianName: "Fidelya Malika",
        topic: "Akses Database & E-Resources",
        method: "Screen Sharing",
        schedule: "2026-11-14 13:30",
        notes: "Konsultasi strategi penelusuran literatur melalui database akademik.",
        status: "Selesai",
        createdAt: "10 Nov 2026, 11:00"
      }
    ];
    localStorage.setItem('lr_consultations', JSON.stringify(initialConsults));
  }
  if (!localStorage.getItem('lr_history')) {
    const initialHistory = [
      {
        id: "HIS-01",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        type: "Penelusuran Literatur",
        detail: "Pencarian: \"referensi digital\" AND perpustakaan (3 hasil)",
        status: "Selesai",
        date: "12 Nov 2026 • 15:20"
      },
      {
        id: "HIS-02",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        type: "Permintaan Dokumen",
        detail: "Digital Library Reference Services in Southeast Asia (REQ-2026-101)",
        status: "Tersedia",
        date: "10 Nov 2026 • 10:45"
      },
      {
        id: "HIS-03",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        type: "Konsultasi Referensi",
        detail: "Konsultasi dengan Zanki Nashuha (Strategi Pencarian Boolean)",
        status: "Terjadwal",
        refId: "CNS-2026-01",
        date: "12 Nov 2026 • 14:30"
      },
      {
        id: "HIS-04",
        userId: "USR-001",
        userName: "Zanki Nashuha",
        type: "Konsultasi Referensi",
        detail: "Konsultasi dengan Fidelya Malika (Scopus & VOSviewer)",
        status: "Selesai",
        refId: "CNS-2026-02",
        date: "14 Nov 2026 • 13:30"
      }
    ];
    localStorage.setItem('lr_history', JSON.stringify(initialHistory));
  }
}

/**
 * Reset all storage to factory defaults
 */
function resetLiteReachData() {
  localStorage.removeItem('lr_users');
  localStorage.removeItem('lr_doc_requests');
  localStorage.removeItem('lr_consultations');
  localStorage.removeItem('lr_history');
  initLiteReachStorage();
}

// Auto initialize on load
initLiteReachStorage();
