export interface DdcClassDetail {
  code: string;
  name: string;
  mainClass: string;
  kategori: string;
  defaultRak: string;
  keywords: string[];
  description: string;
  suggestedTitlePrefix?: string;
}

export interface DdcSuggestion {
  code: string;
  name: string;
  mainClass: string;
  defaultRak: string;
  confidence: 'Akurasi Tinggi' | 'Akurasi Sedang' | 'Rekomendasi Kategori';
  reason: string;
  score: number;
}

export interface AutoPopulateOptions {
  populateDdc?: boolean;
  populateKategori?: boolean;
  populateRak?: boolean;
  populateSinopsis?: boolean;
  populateJudul?: boolean;
  overwriteExisting?: boolean;
}

export const DDC_DETAILED_DATABASE: DdcClassDetail[] = [
  // 000 - KARYA UMUM, ENSIKLOPEDIA & INFORMATIKA
  {
    code: '000',
    name: 'Karya Umum, Ensiklopedia & Informatika',
    mainClass: '000 - Karya Umum & Komputer',
    kategori: 'Umum',
    defaultRak: 'Rak 3A',
    keywords: ['karya umum', 'informasi', 'pengetahuan', 'literasi', 'buku pintar', 'referensi umum', 'serba tahu'],
    description: 'Klasifikasi utama karya umum, wawasan ilmu pengetahuan umum, ensiklopedia serba ada, dan sistem informasi.',
    suggestedTitlePrefix: 'Buku Pintar Pengetahuan Umum',
  },
  {
    code: '004',
    name: 'Komputer, Pemrograman & Internet',
    mainClass: '000 - Karya Umum & Komputer',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 2B',
    keywords: ['komputer', 'informatika', 'pemrograman', 'coding', 'software', 'hardware', 'internet', 'algoritma', 'digital', 'laptop', 'aplikasi', 'robotik', 'cyber', 'scratch'],
    description: 'Sistem komputer, perangkat keras dan lunak, dasar pemrograman anak, literasi digital, dan pemanfaatan internet sehat.',
    suggestedTitlePrefix: 'Dasar Pemrograman Komputer untuk Anak',
  },
  {
    code: '020',
    name: 'Ilmu Perpustakaan & Manajemen Informasi',
    mainClass: '000 - Karya Umum & Komputer',
    kategori: 'Umum',
    defaultRak: 'Rak 3B',
    keywords: ['perpustakaan', 'pustaka', 'kearsipan', 'katalog', 'dokumentasi', 'literasi informasi', 'pustakawan'],
    description: 'Tata kelola perpustakaan sekolah, pedoman katalogisasi DDC, dan pembinaan minat baca literasi.',
    suggestedTitlePrefix: 'Panduan Perpustakaan & Literasi Sekolah',
  },
  {
    code: '030',
    name: 'Ensiklopedia Umum & Buku Pintar',
    mainClass: '000 - Karya Umum & Komputer',
    kategori: 'Ensiklopedia / Referensi',
    defaultRak: 'Rak 3A',
    keywords: ['ensiklopedia', 'buku pintar', 'referensi', 'pengetahuan umum', 'seri pustaka', 'wawasan dunia', 'fakta unik', 'kamus visual', 'flora fauna', 'alam semesta'],
    description: 'Kumpulan referensi ensiklopedia bergambar umum lintas bidang ilmu pengetahuan untuk jenjang sekolah.',
    suggestedTitlePrefix: 'Ensiklopedia Cilik: Fakta & Pengetahuan Dunia',
  },

  // 100 - FILSAFAT & PSIKOLOGI
  {
    code: '100',
    name: 'Filsafat & Psikologi',
    mainClass: '100 - Filsafat & Psikologi',
    kategori: 'Umum',
    defaultRak: 'Rak 3B',
    keywords: ['filsafat', 'psikologi', 'logika', 'akal', 'berpikir kritis', 'kepribadian', 'kejiwaan'],
    description: 'Dasar berpikir logis, filsafat pemikiran bijak, dan pengenalan ilmu psikologi dasar.',
    suggestedTitlePrefix: 'Mengenal Logika & Cara Berpikir Cermat',
  },
  {
    code: '150',
    name: 'Psikologi Anak & Karakter',
    mainClass: '100 - Filsafat & Psikologi',
    kategori: 'Umum',
    defaultRak: 'Rak 3B',
    keywords: ['psikologi', 'emosi', 'mental', 'percaya diri', 'motivasi', 'pengembangan diri', 'kecerdasan', 'bakat', 'kebiasaan', 'perilaku', 'karakter', 'tumbuh kembang'],
    description: 'Pengembangan mental anak, pembentukan karakter mandiri, manajemen emosi, dan kecerdasan interpersonal.',
    suggestedTitlePrefix: 'Membangun Karakter Juara & Percaya Diri',
  },
  {
    code: '170',
    name: 'Etika & Budi Pekerti',
    mainClass: '100 - Filsafat & Psikologi',
    kategori: 'Umum',
    defaultRak: 'Rak 3B',
    keywords: ['etika', 'moral', 'budi pekerti', 'sopan santun', 'kejujuran', 'tata krama', 'akhlak mulia', 'kebaikan', 'disiplin', 'tanggung jawab'],
    description: 'Pendidikan tata krama, sopan santun di sekolah dan rumah, serta nilai moralitas kejujuran.',
    suggestedTitlePrefix: 'Budi Pekerti & Sopan Santun Anak Teladan',
  },

  // 200 - AGAMA
  {
    code: '200',
    name: 'Agama & Keberagaman Beragama',
    mainClass: '200 - Agama',
    kategori: 'Agama',
    defaultRak: 'Rak 1C',
    keywords: ['agama', 'kerukunan', 'toleransi', 'keberagaman agama', 'tempat ibadah', 'hari besar keagamaan', 'spiritual', 'moderasi'],
    description: 'Pendidikan nilai keagamaan, toleransi antarumat beragama, dan pengenalan ragam agama resmi di Indonesia.',
    suggestedTitlePrefix: 'Mengenal Keberagaman Agama & Indahnya Toleransi',
  },
  {
    code: '297',
    name: 'Agama Islam (Pendidikan Agama Islam)',
    mainClass: '200 - Agama',
    kategori: 'Agama',
    defaultRak: 'Rak 1C',
    keywords: ['islam', 'pendidikan agama islam', 'pai', 'muslim', 'muslimah', 'syariat', 'hijriyah', 'dakwah'],
    description: 'Buku teks utama dan suplemen materi Pendidikan Agama Islam dan Budi Pekerti untuk peserta didik.',
    suggestedTitlePrefix: 'Pendidikan Agama Islam & Budi Pekerti',
  },
  {
    code: '297.1',
    name: 'Al-Qur\'an, Hadis, Tajwid & Doa',
    mainClass: '200 - Agama',
    kategori: 'Agama',
    defaultRak: 'Rak 1C',
    keywords: ['qur\'an', 'al-qur\'an', 'quran', 'hadis', 'hadits', 'tajwid', 'juz amma', 'doa harian', 'ayat', 'surah', 'hafalan', 'makharijul huruf'],
    description: 'Panduan membaca kitab suci Al-Qur\'an, kaidah hukum tajwid, hafalan Juz \'Amma, dan himpunan doa harian anak shaleh.',
    suggestedTitlePrefix: 'Panduan Lengkap Belajar Tajwid & Juz Amma',
  },
  {
    code: '297.2',
    name: 'Aqidah & Akhlak Islam',
    mainClass: '200 - Agama',
    kategori: 'Agama',
    defaultRak: 'Rak 1C',
    keywords: ['aqidah', 'akhlak', 'rukun iman', 'iman', 'asmaul husna', 'tauhid', 'malaikat', 'rasul', 'kiamat', 'takdir', 'akhlak terpuji'],
    description: 'Dasar keyakinan iman kepada Allah SWT, 99 Asmaul Husna, malaikat, hari akhir, dan pembentukan akhlak terpuji.',
    suggestedTitlePrefix: 'Mengenal Rukun Iman & Indahnya Asmaul Husna',
  },
  {
    code: '297.3',
    name: 'Fiqih & Ibadah (Sholat, Puasa, Zakat)',
    mainClass: '200 - Agama',
    kategori: 'Agama',
    defaultRak: 'Rak 1C',
    keywords: ['fiqih', 'sholat', 'salat', 'wudhu', 'puasa', 'ramadhan', 'zakat', 'haji', 'tuntunan sholat', 'ibadah', 'rukun islam', 'bersuci', 'thaharah'],
    description: 'Tuntunan praktis thaharah berwudhu, tata cara sholat wajib dan sunnah bergambar, serta amalan rukun Islam.',
    suggestedTitlePrefix: 'Tuntunan Sholat & Ibadah Bergambar untuk Anak',
  },
  {
    code: '297.9',
    name: 'Kisah Nabi, Rasul & Sejarah Islam',
    mainClass: '200 - Agama',
    kategori: 'Agama',
    defaultRak: 'Rak 1C',
    keywords: ['nabi', 'rasul', 'kisah nabi', '25 nabi', 'muhammad', 'sahabat nabi', 'khulafaur rasyidin', 'sejarah islam', 'tarikh', 'mukjizat'],
    description: 'Biografi dan kisah keteladanan 25 Nabi dan Rasul, riwayat Nabi Muhammad SAW, serta kepahlawanan Khulafaur Rasyidin.',
    suggestedTitlePrefix: 'Kisah 25 Nabi & Rasul Penuh Teladan',
  },

  // 300 - ILMU SOSIAL & PENDIDIKAN
  {
    code: '300',
    name: 'Ilmu Sosial & Pendidikan',
    mainClass: '300 - Ilmu Sosial',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 1B',
    keywords: ['sosial', 'ips', 'masyarakat', 'pendidikan', 'kehidupan sosial', 'komunitas', 'interaksi', 'lingkungan sosial'],
    description: 'Kajian interaksi sosial kemasyarakatan, lingkungan sosial sekitar siswa, dan konsep ilmu sosial terpadu.',
    suggestedTitlePrefix: 'Ilmu Pengetahuan Sosial (IPS) & Kehidupan Masyarakat',
  },
  {
    code: '320',
    name: 'Pendidikan Pancasila & Kewarganegaraan (PPKn)',
    mainClass: '300 - Ilmu Sosial',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 1B',
    keywords: ['pancasila', 'kewarganegaraan', 'ppkn', 'uud 1945', 'garuda', 'bhineka tunggal ika', 'nkri', 'demokrasi', 'hak dan kewajiban', 'gotong royong', 'cinta tanah air'],
    description: 'Buku teks utama dan pengayaan nilai-nilai luhur Pancasila, UUD 1945, persatuan NKRI, dan hak kewajiban warga negara.',
    suggestedTitlePrefix: 'Pendidikan Pancasila & Kewarganegaraan (PPKn)',
  },
  {
    code: '330',
    name: 'Ekonomi Dasar & Literasi Finansial',
    mainClass: '300 - Ilmu Sosial',
    kategori: 'Sejarah & Budaya',
    defaultRak: 'Rak 2C',
    keywords: ['ekonomi', 'uang', 'menabung', 'koperasi', 'pasar', 'jual beli', 'kegiatan ekonomi', 'produksi', 'konsumsi', 'distribusi', 'finansial anak', 'celengan'],
    description: 'Pengenalan literasi keuangan praktis untuk anak, gemar menabung, koperasi sekolah, dan peran uang dalam jual beli.',
    suggestedTitlePrefix: 'Cerdas Menabung & Mengenal Literasi Finansial',
  },
  {
    code: '398.2',
    name: 'Cerita Rakyat, Dongeng & Fabel Nusantara',
    mainClass: '300 - Ilmu Sosial',
    kategori: 'Fiksi / Cerita',
    defaultRak: 'Rak 2A',
    keywords: ['dongeng', 'cerita rakyat', 'fabel', 'mitos', 'legenda', 'danau toba', 'malin kundang', 'timun mas', 'bawang merah', 'si kancil', 'kancil', 'nusantara', 'folklore', 'sangkuriang', 'roro jonggrang'],
    description: 'Kumpulan cerita rakyat warisan leluhur dari seluruh kepulauan Nusantara, dongeng binatang fabel, dan legenda asal-usul.',
    suggestedTitlePrefix: 'Cerita Rakyat & Dongeng Nusantara Pilihan',
  },

  // 400 - BAHASA
  {
    code: '400',
    name: 'Bahasa & Linguistik Umum',
    mainClass: '400 - Bahasa',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 1B',
    keywords: ['bahasa', 'linguistik', 'komunikasi', 'tata bahasa', 'kata', 'kalimat', 'fonem', 'ejaan'],
    description: 'Dasar ilmu kebahasaan, cara berkomunikasi lisan dan tulisan, serta sejarah perkembangan bahasa.',
    suggestedTitlePrefix: 'Keterampilan Berbahasa & Komunikasi Aktif',
  },
  {
    code: '413',
    name: 'Kamus Bahasa',
    mainClass: '400 - Bahasa',
    kategori: 'Ensiklopedia / Referensi',
    defaultRak: 'Rak 3A',
    keywords: ['kamus', 'dictionary', 'kamus bergambar', 'kosakata', 'arti kata', 'tesaurus', 'kamus dwi bahasa', 'istilah'],
    description: 'Kamus Besar Bahasa Indonesia (KBBI), kamus dwibahasa Inggris-Indonesia, dan kamus tematik visual bergambar.',
    suggestedTitlePrefix: 'Kamus Tematik Bergambar Indonesia - Inggris',
  },
  {
    code: '420',
    name: 'Bahasa Inggris Dasar',
    mainClass: '400 - Bahasa',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 1B',
    keywords: ['bahasa inggris', 'english', 'vocabulary', 'grammar', 'conversation', 'speaking', 'reading', 'kids english', 'phonics', 'fun english'],
    description: 'Pembelajaran bahasa Inggris komunikatif untuk jenjang sekolah dasar, mencakup kosakata harian dan percakapan interaktif.',
    suggestedTitlePrefix: 'Basic English for Elementary School',
  },
  {
    code: '499.221',
    name: 'Bahasa Indonesia (Tata Bahasa & Membaca)',
    mainClass: '400 - Bahasa',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 1B',
    keywords: ['bahasa indonesia', 'membaca', 'menulis', 'ejaan', 'kbbi', 'literasi', 'teks', 'paragraf', 'huruf tegak', 'kosakata', 'teks narasi', 'membaca lancar'],
    description: 'Buku teks Bahasa Indonesia, pembinaan kemahiran membaca nyaring, menulis teks deskripsi, ejaan EYD, dan apresiasi sastra.',
    suggestedTitlePrefix: 'Bahasa Indonesia: Cerdas Berbahasa & Sastra',
  },

  // 500 - ILMU PENGETAHUAN ALAM (IPA) & SAINS
  {
    code: '500',
    name: 'Ilmu Pengetahuan Alam (IPA) & Sains',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 1C',
    keywords: ['ipa', 'sains', 'alam', 'eksperimen', 'percobaan sains', 'fenomena alam', 'ilmu sains', 'alam semesta', 'penelitian'],
    description: 'Buku teks utama IPAS/IPA terpadu, konsep hukum alam, metode observasi ilmiah, dan percobaan sains seru.',
    suggestedTitlePrefix: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
  },
  {
    code: '503',
    name: 'Ensiklopedia Sains & Alam Semesta',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Ensiklopedia / Referensi',
    defaultRak: 'Rak 3A',
    keywords: ['ensiklopedia sains', 'sains anak', 'tanya jawab sains', 'eksperimen sains', 'wawasan alam', 'bumi'],
    description: 'Buku referensi sains bergambar dengan visual warna-warni menjelaskan misteri alam semesta dan teknologi.',
    suggestedTitlePrefix: 'Ensiklopedia Sains Anak Pintar',
  },
  {
    code: '510',
    name: 'Matematika, Pecahan & Geometri',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 1A',
    keywords: ['matematika', 'hitung', 'berhitung', 'pecahan', 'geometri', 'bangun datar', 'bangun ruang', 'aljabar', 'perkalian', 'pembagian', 'sudut', 'statistika', 'numerasi', 'mathematic', 'rumus matematika'],
    description: 'Buku pelajaran matematika SD, latihan berhitung cepat, pemahaman bangun ruang/datar, pecahan, persentase, dan statistika.',
    suggestedTitlePrefix: 'Matematika Asyik & Numerasi Praktis',
  },
  {
    code: '520',
    name: 'Astronomi, Tata Surya & Luar Angkasa',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 1A',
    keywords: ['astronomi', 'tata surya', 'planet', 'bumi', 'matahari', 'bulan', 'bintang', 'luar angkasa', 'antariksa', 'galaksi', 'roket', 'astronot', 'gerhana', 'komet'],
    description: 'Eksplorasi tata surya semesta, 8 planet, orbit bulan, fenomena gerhana, misi luar angkasa, dan bintang di langit malam.',
    suggestedTitlePrefix: 'Menjelajahi Tata Surya & Keajaiban Antariksa',
  },
  {
    code: '530',
    name: 'Fisika Dasar (Energi, Gaya & Magnet)',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 1A',
    keywords: ['fisika', 'gaya', 'gerak', 'energi', 'listrik', 'magnet', 'cahaya', 'bunyi', 'panas', 'pesawat sederhana', 'kalor', 'tarikan', 'dorongan'],
    description: 'Prinsip dasar gaya gerak, sifat pemantulan cahaya, gelombang bunyi, muatan listrik sederhana, dan energi terbarukan.',
    suggestedTitlePrefix: 'Fisika Seru: Mengenal Energi, Gaya & Magnet',
  },
  {
    code: '570',
    name: 'Biologi, Daur Hidup & Ekosistem',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 1A',
    keywords: ['biologi', 'daur hidup', 'metamorfosis', 'ekosistem', 'rantai makanan', 'jaring makanan', 'makhluk hidup', 'sel', 'mikroorganisme', 'habitat'],
    description: 'Metamorfosis kupu-kupu dan katak, keseimbangan rantai makanan di sawah dan hutan, serta ciri khusus makhluk hidup.',
    suggestedTitlePrefix: 'Daur Hidup Makhluk Hidup & Keseimbangan Ekosistem',
  },
  {
    code: '580',
    name: 'Dunia Tumbuhan & Flora',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 1A',
    keywords: ['tumbuhan', 'flora', 'pohon', 'bunga', 'daun', 'akar', 'tanaman obat', 'perkecambahan', 'buah', 'fotosintesis', 'klorofil', 'biji'],
    description: 'Bagian-bagian tumbuhan, proses fotosintesis dengan bantuan sinar matahari, keanekaragaman flora tropis, dan tanaman herbal.',
    suggestedTitlePrefix: 'Mengenal Ragam Tumbuhan & Keunikan Tanaman',
  },
  {
    code: '590',
    name: 'Dunia Hewan & Fauna',
    mainClass: '500 - Sains & Matematika',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 1A',
    keywords: ['hewan', 'fauna', 'binatang', 'satwa', 'mamalia', 'reptil', 'burung', 'serangga', 'ikan', 'dinosaurus', 'habitat hewan', 'satwa langka', 'komodo', 'orangutan'],
    description: 'Klasifikasi hewan herbivora, karnivora, omnivora, adaptasi bentuk tubuh satwa, dan pelestarian satwa langka Indonesia.',
    suggestedTitlePrefix: 'Ensiklopedia Fauna Nusantara & Satwa Dunia',
  },

  // 600 - TEKNOLOGI TERAPAN & KESEHATAN
  {
    code: '600',
    name: 'Teknologi Terapan & Rekayasa',
    mainClass: '600 - Teknologi & Kesehatan',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 2B',
    keywords: ['teknologi', 'terapan', 'rekayasa', 'mesin', 'penemuan', 'inovasi', 'alat transportasi', 'pabrik', 'konstruksi'],
    description: 'Sejarah penemuan teknologi penting yang mengubah kehidupan manusia, mesin sederhana, dan inovasi industri modern.',
    suggestedTitlePrefix: 'Penemuan Hebat & Keajaiban Teknologi',
  },
  {
    code: '610',
    name: 'Kesehatan, Anatomi Tubuh & Gizi Sehat',
    mainClass: '600 - Teknologi & Kesehatan',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 2B',
    keywords: ['kesehatan', 'tubuh manusia', 'panca indra', 'organ tubuh', 'pola makan', 'gizi', 'vitamin', 'kebersihan', 'penyakit', 'uks', 'pertolongan pertama', 'jantung', 'paru-paru'],
    description: 'Susunan rangka dan organ tubuh manusia, panca indera, menu 4 sehat 5 sempurna, gizi seimbang, dan kebiasaan cuci tangan.',
    suggestedTitlePrefix: 'Mengenal Organ Tubuh Manusia & Hidup Sehat',
  },
  {
    code: '630',
    name: 'Pertanian, Perkebunan & Peternakan',
    mainClass: '600 - Teknologi & Kesehatan',
    kategori: 'Sains & Teknologi',
    defaultRak: 'Rak 2B',
    keywords: ['pertanian', 'tanaman', 'berkebun', 'hidroponik', 'peternakan', 'ikan hias', 'budidaya', 'unggas', 'sapi', 'padi', 'pupuk organik'],
    description: 'Panduan bercocok tanam hidroponik di pekarangan sekolah, memelihara ikan air tawar, dan budidaya tanaman pangan.',
    suggestedTitlePrefix: 'Panduan Praktis Menanam & Beternak Ramah Lingkungan',
  },
  {
    code: '640',
    name: 'Tata Boga & Keterampilan Kuliner',
    mainClass: '600 - Teknologi & Kesehatan',
    kategori: 'Umum',
    defaultRak: 'Rak 2B',
    keywords: ['masak', 'masakan', 'kuliner', 'resep', 'kue', 'makanan sehat', 'dapur', 'tata boga', 'bekal sekolah'],
    description: 'Keterampilan memasak praktis, kreasi bekal sekolah bergizi, dan resep jajanan tradisional sehat nusantara.',
    suggestedTitlePrefix: 'Kreasi Olahan Makanan Sehat & Resep Praktis',
  },
  {
    code: '680',
    name: 'Prakarya & Kerajinan Tangan',
    mainClass: '600 - Teknologi & Kesehatan',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 2B',
    keywords: ['prakarya', 'kerajinan', 'kriya', 'origami', 'daur ulang', 'membuat mainan', 'kardus', 'anyaman', 'batik', 'karya seni', 'plastisin'],
    description: 'Panduan prakarya siswa, seni melipat kertas origami, kerajinan dari bahan daur ulang botol dan kardus bekas, serta anyaman.',
    suggestedTitlePrefix: 'Prakarya Kreatif & Kerajinan Bahan Daur Ulang',
  },

  // 700 - KESENIAN & OLAHRAGA
  {
    code: '700',
    name: 'Kesenian & Kebudayaan',
    mainClass: '700 - Kesenian & Olahraga',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 2C',
    keywords: ['seni', 'budaya', 'tari', 'teater', 'rupa', 'pameran', 'karya seni', 'estetika', 'kebudayaan daerah'],
    description: 'Pengantar seni budaya, ragam tari tradisional Indonesia, pagelaran seni anak, dan apresiasi karya estetika.',
    suggestedTitlePrefix: 'Seni Budaya & Apresiasi Ragam Tari Tradisional',
  },
  {
    code: '740',
    name: 'Menggambar, Melukis & Seni Rupa',
    mainClass: '700 - Kesenian & Olahraga',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 2C',
    keywords: ['menggambar', 'melukis', 'mewarnai', 'seni rupa', 'sketsa', 'komik', 'ilustrasi', 'warna', 'krayon', 'cat air', 'desain grafis'],
    description: 'Langkah mudah menggambar hewan dan pemandangan, teknik pencampuran warna cat air, dan pembuatan komik strip sederhana.',
    suggestedTitlePrefix: 'Langkah Mudah Menggambar & Melukis untuk Pemula',
  },
  {
    code: '780',
    name: 'Seni Musik & Lagu Kebangsaan',
    mainClass: '700 - Kesenian & Olahraga',
    kategori: 'Sejarah & Budaya',
    defaultRak: 'Rak 2C',
    keywords: ['musik', 'lagu wajib', 'lagu nasional', 'lagu daerah', 'not angka', 'pianika', 'alat musik', 'angklung', 'gamelan', 'recorder', 'harmoni'],
    description: 'Himpunan not angka lagu wajib nasional Indonesia, partitur lagu daerah 38 provinsi, dan panduan meniup pianika/rekorder.',
    suggestedTitlePrefix: 'Lagu Wajib Nasional & Lagu Daerah Nusantara',
  },
  {
    code: '796',
    name: 'Pendidikan Jasmani, Olahraga & Kesehatan (PJOK)',
    mainClass: '700 - Kesenian & Olahraga',
    kategori: 'Pelajaran',
    defaultRak: 'Rak 2C',
    keywords: ['olahraga', 'pjok', 'sepak bola', 'bola voli', 'bola basket', 'bulutangkis', 'renang', 'senam', 'atletik', 'lari', 'kasti', 'kebugaran', 'senam irama'],
    description: 'Buku panduan PJOK sekolah dasar, aturan permainan kasti, sepak bola mini, bulutangkis, senam irama, dan kebugaran tubuh.',
    suggestedTitlePrefix: 'Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK)',
  },

  // 800 - SASTRA & FIKSI
  {
    code: '800',
    name: 'Kesusastraan & Teori Sastra',
    mainClass: '800 - Sastra & Fiksi',
    kategori: 'Fiksi / Cerita',
    defaultRak: 'Rak 2A',
    keywords: ['sastra', 'kesusastraan', 'apresiasi sastra', 'menulis kreatif', 'gaya bahasa', 'majas', 'alur cerita', 'tokoh'],
    description: 'Pengenalan unsur intrinsik cerita, penokohan karakter, tema cerita, majas perumpamaan, dan teknik menulis karya sastra.',
    suggestedTitlePrefix: 'Menulis Cerita Kreatif & Apresiasi Sastra',
  },
  {
    code: '808.8',
    name: 'Kumpulan Puisi & Pantun Anak',
    mainClass: '800 - Sastra & Fiksi',
    kategori: 'Fiksi / Cerita',
    defaultRak: 'Rak 2A',
    keywords: ['puisi', 'pantun', 'sajak', 'drama', 'antologi', 'teater sekolah', 'menulis puisi', 'deklamasi', 'pantun jenaka', 'pantun nasihat'],
    description: 'Antologi bait puisi anak bertema alam dan persahabatan, pantun nasihat orang tua, serta naskah drama pementasan panggung mini.',
    suggestedTitlePrefix: 'Untaian Puisi & Pantun Nasihat Anak Indonesia',
  },
  {
    code: '899.221',
    name: 'Sastra & Cerita Fiksi Indonesia',
    mainClass: '800 - Sastra & Fiksi',
    kategori: 'Fiksi / Cerita',
    defaultRak: 'Rak 2A',
    keywords: ['novel', 'cerpen', 'fiksi', 'cerita anak', 'petualangan', 'kisah misteri', 'sahabat', 'buku cerita', 'dongeng fiksi', 'komik literasi', 'bacaan bergambar'],
    description: 'Karya fiksi novel anak Indonesia bermuatan karakter, cerpen persahabatan di sekolah, dan petualangan fantasi seru.',
    suggestedTitlePrefix: 'Petualangan Sahabat Literasi Cilik',
  },

  // 900 - SEJARAH & GEOGRAFI
  {
    code: '900',
    name: 'Sejarah & Geografi Dunia',
    mainClass: '900 - Sejarah & Geografi',
    kategori: 'Sejarah & Budaya',
    defaultRak: 'Rak 3C',
    keywords: ['sejarah', 'geografi', 'bumi', 'peradaban', 'negara', 'zaman purba', 'sejarah dunia', 'garis khatulistiwa'],
    description: 'Garis waktu peradaban kuno dunia, penjelajahan samudra, dan karakteristik bentang geografi benua-benua di bumi.',
    suggestedTitlePrefix: 'Jejak Peradaban Sejarah & Geografi Dunia',
  },
  {
    code: '912',
    name: 'Atlas & Peta Dunia / Nusantara',
    mainClass: '900 - Sejarah & Geografi',
    kategori: 'Ensiklopedia / Referensi',
    defaultRak: 'Rak 3A',
    keywords: ['atlas', 'peta', 'globe', 'provinsi indonesia', 'benua', 'samudra', 'geografi', 'ibu kota', 'garis bujur', 'skala peta'],
    description: 'Atlas resmi Indonesia terlengkap 38 provinsi dilengkapi peta tematik sumber daya alam, peta negara tetangga ASEAN, dan benua.',
    suggestedTitlePrefix: 'Atlas Lengkap Indonesia & Wawasan Benua Dunia',
  },
  {
    code: '920',
    name: 'Biografi Tokoh & Pahlawan Nasional',
    mainClass: '900 - Sejarah & Geografi',
    kategori: 'Sejarah & Budaya',
    defaultRak: 'Rak 3C',
    keywords: ['biografi', 'pahlawan', 'tokoh', 'kartini', 'soekarno', 'hatta', 'sudirman', 'ki hadjar dewantara', 'habibie', 'pahlawan nasional', 'teladan bangsa', 'riwayat hidup'],
    description: 'Kisah riwayat hidup pahlawan perintis kemerdekaan RI, ilmuwan inspiratif, tokoh pendidikan, dan negarawan teladan bangsa.',
    suggestedTitlePrefix: 'Kisah Inspiratif Pahlawan & Tokoh Teladan Bangsa',
  },
  {
    code: '959.8',
    name: 'Sejarah Nasional Indonesia',
    mainClass: '900 - Sejarah & Geografi',
    kategori: 'Sejarah & Budaya',
    defaultRak: 'Rak 3C',
    keywords: ['sejarah', 'sejarah indonesia', 'kemerdekaan', 'proklamasi', 'kerajaan nusantara', 'majapahit', 'sriwijaya', 'penjajahan', 'sumpah pemuda', 'peristiwa 17 agustus'],
    description: 'Rentetan sejarah kejayaan kerajaan Sriwijaya dan Majapahit, perlawanan kolonialisme, Sumpah Pemuda 1928, hingga detik-detik Proklamasi 1945.',
    suggestedTitlePrefix: 'Sejarah Lengkap Perjuangan Bangsa Indonesia',
  },
];

/**
 * 10 Main DDC Summary Classes (000 to 900)
 */
export const DDC_MAIN_CLASSES = [
  { code: 'ALL', label: 'Semua Kelas DDC', icon: 'Layers' },
  { code: '000', label: '000 Karya Umum & Komputer', count: 4 },
  { code: '100', label: '100 Filsafat & Psikologi', count: 3 },
  { code: '200', label: '200 Agama & PAI', count: 6 },
  { code: '300', label: '300 Ilmu Sosial & Cerita Rakyat', count: 4 },
  { code: '400', label: '400 Bahasa & Kamus', count: 4 },
  { code: '500', label: '500 Sains & Matematika', count: 9 },
  { code: '600', label: '600 Teknologi & Kesehatan', count: 5 },
  { code: '700', label: '700 Seni, Musik & Olahraga', count: 4 },
  { code: '800', label: '800 Sastra, Fiksi & Puisi', count: 3 },
  { code: '900', label: '900 Sejarah, Geografi & Atlas', count: 4 },
];

/**
 * Smart DDC Suggester Engine:
 * Analyzes book title and category against the standard DDC knowledge database.
 */
export function getDdcSuggestions(judul: string, kategori: string): DdcSuggestion[] {
  const cleanTitle = (judul || '').toLowerCase().trim();
  const cleanKat = (kategori || '').toLowerCase().trim();

  if (!cleanTitle && !cleanKat) {
    return [
      {
        code: '500',
        name: 'Sains & Matematika',
        mainClass: '500 - Sains & Matematika',
        defaultRak: 'Rak 1A',
        confidence: 'Rekomendasi Kategori',
        reason: 'Kelas utama ilmu pengetahuan alam',
        score: 1,
      },
      {
        code: '899.221',
        name: 'Sastra & Cerita Fiksi Indonesia',
        mainClass: '800 - Sastra & Fiksi',
        defaultRak: 'Rak 2A',
        confidence: 'Rekomendasi Kategori',
        reason: 'Koleksi fiksi bacaan anak',
        score: 1,
      },
    ];
  }

  const stopWords = new Set([
    'dan', 'yang', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan',
    'adalah', 'buku', 'sd', 'kelas', 'tingkat', 'edisi', 'panduan',
    'seri', 'jilid', 'anak', 'sekolah',
  ]);
  const titleWords = cleanTitle
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  const scored: DdcSuggestion[] = [];

  for (const item of DDC_DETAILED_DATABASE) {
    let score = 0;
    const matchReasons: string[] = [];

    // 1. Keyword matching from title
    for (const kw of item.keywords) {
      if (cleanTitle.includes(kw)) {
        score += kw.includes(' ') ? 15 : 10;
        matchReasons.push(`"${kw}"`);
      }
    }

    // 2. Exact word tokens
    for (const word of titleWords) {
      for (const kw of item.keywords) {
        if (kw === word) {
          score += 12;
        } else if (kw.includes(word) && word.length > 3) {
          score += 4;
        }
      }
    }

    // 3. Category affinity bonus
    if (cleanKat && item.kategori.toLowerCase() === cleanKat) {
      score += 6;
      matchReasons.push(`Kategori: ${item.kategori}`);
    } else if (
      cleanKat === 'pelajaran' &&
      (item.code.startsWith('5') ||
        item.code.startsWith('4') ||
        item.code === '320' ||
        item.code === '796')
    ) {
      score += 5;
    } else if (
      cleanKat.includes('fiksi') &&
      (item.code.startsWith('8') || item.code === '398.2')
    ) {
      score += 8;
    } else if (
      cleanKat.includes('sains') &&
      (item.code.startsWith('5') || item.code.startsWith('6') || item.code === '004')
    ) {
      score += 7;
    } else if (cleanKat.includes('agama') && item.code.startsWith('2')) {
      score += 10;
    } else if (
      cleanKat.includes('sejarah') &&
      (item.code.startsWith('9') || item.code === '780')
    ) {
      score += 8;
    } else if (
      cleanKat.includes('ensiklopedia') &&
      (item.code === '030' || item.code === '912' || item.code === '413')
    ) {
      score += 8;
    }

    if (score > 4) {
      let confidence: 'Akurasi Tinggi' | 'Akurasi Sedang' | 'Rekomendasi Kategori' =
        'Akurasi Sedang';
      if (score >= 18) {
        confidence = 'Akurasi Tinggi';
      } else if (score < 10) {
        confidence = 'Rekomendasi Kategori';
      }

      const uniqueReasons = Array.from(new Set(matchReasons)).slice(0, 3).join(', ');
      const reasonText = uniqueReasons
        ? `Cocok dengan kata kunci: ${uniqueReasons}`
        : `Sesuai dengan subjek ${item.name}`;

      scored.push({
        code: item.code,
        name: item.name,
        mainClass: item.mainClass,
        defaultRak: item.defaultRak,
        confidence,
        reason: reasonText,
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    if (cleanKat.includes('agama')) {
      return [
        {
          code: '297',
          name: 'Agama Islam (Pendidikan Agama Islam)',
          mainClass: '200 - Agama',
          defaultRak: 'Rak 1C',
          confidence: 'Rekomendasi Kategori',
          reason: 'Berdasarkan pilihan Kategori Agama',
          score: 5,
        },
      ];
    }
    if (cleanKat.includes('fiksi')) {
      return [
        {
          code: '899.221',
          name: 'Sastra & Cerita Fiksi Indonesia',
          mainClass: '800 - Sastra & Fiksi',
          defaultRak: 'Rak 2A',
          confidence: 'Rekomendasi Kategori',
          reason: 'Berdasarkan pilihan Kategori Fiksi / Cerita',
          score: 5,
        },
      ];
    }
    if (cleanKat.includes('sains')) {
      return [
        {
          code: '500',
          name: 'Ilmu Pengetahuan Alam (IPA) & Sains',
          mainClass: '500 - Sains & Matematika',
          defaultRak: 'Rak 1C',
          confidence: 'Rekomendasi Kategori',
          reason: 'Berdasarkan pilihan Kategori Sains & Teknologi',
          score: 5,
        },
      ];
    }
    if (cleanKat.includes('sejarah')) {
      return [
        {
          code: '959.8',
          name: 'Sejarah Nasional Indonesia',
          mainClass: '900 - Sejarah & Geografi',
          defaultRak: 'Rak 3C',
          confidence: 'Rekomendasi Kategori',
          reason: 'Berdasarkan pilihan Kategori Sejarah & Budaya',
          score: 5,
        },
      ];
    }

    return [
      {
        code: '000',
        name: 'Karya Umum, Ensiklopedia & Informatika',
        mainClass: '000 - Karya Umum & Komputer',
        defaultRak: 'Rak 3A',
        confidence: 'Rekomendasi Kategori',
        reason: 'Klasifikasi umum karya',
        score: 2,
      },
    ];
  }

  return scored.slice(0, 4);
}

/**
 * Helper to auto-populate book metadata from selected DDC classification
 */
export function populateBookMetadataFromDdc<T extends Record<string, any>>(
  ddcCode: string,
  existing?: T,
  options: AutoPopulateOptions = {
    populateDdc: true,
    populateKategori: true,
    populateRak: true,
    populateSinopsis: true,
    populateJudul: false,
    overwriteExisting: false,
  }
): { populatedData: Partial<T>; appliedFields: string[] } {
  const ddcItem = DDC_DETAILED_DATABASE.find((d) => d.code === ddcCode);
  const appliedFields: string[] = [];

  if (!ddcItem) {
    return {
      populatedData: {
        ...(existing || {}),
        ddc: ddcCode,
      } as unknown as Partial<T>,
      appliedFields: ['ddc'],
    };
  }

  const result: any = { ...(existing || {}) };

  // 1. DDC Code
  if (options.populateDdc !== false) {
    result.ddc = ddcItem.code;
    appliedFields.push('Kode DDC');
  }

  // 2. Kategori Koleksi
  if (options.populateKategori !== false) {
    if (options.overwriteExisting || !result.kategori || result.kategori === 'Umum') {
      result.kategori = ddcItem.kategori;
      appliedFields.push('Kategori Koleksi');
    }
  }

  // 3. Rekomendasi Lokasi Rak
  if (options.populateRak !== false) {
    if (
      options.overwriteExisting ||
      !result.rak ||
      result.rak === 'Rak 1A' ||
      result.rak === 'Rak Umum'
    ) {
      result.rak = ddcItem.defaultRak;
      appliedFields.push('Lokasi Rak');
    }
  }

  // 4. Ringkasan / Sinopsis Subjek
  if (options.populateSinopsis !== false) {
    if (options.overwriteExisting || !result.sinopsis || result.sinopsis.trim() === '') {
      result.sinopsis = ddcItem.description;
      appliedFields.push('Sinopsis / Deskripsi Subjek');
    }
  }

  // 5. Saran Judul (hanya jika judul masih kosong)
  if (options.populateJudul) {
    if (!result.judul || result.judul.trim() === '') {
      result.judul = ddcItem.suggestedTitlePrefix || ddcItem.name;
      appliedFields.push('Judul Buku');
    }
  }

  return {
    populatedData: result,
    appliedFields,
  };
}
