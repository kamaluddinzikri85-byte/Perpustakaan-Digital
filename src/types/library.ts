export interface SchoolSettings {
  schoolName: string;
  schoolSub: string;
  schoolAddress: string;
  npsn: string;
  npp: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  kepalaPerpus: string;
  nipKepalaPerpus: string;
  petugasName: string;
  fineRate: number;
  maxLoanDays: number;
  maxLoanBooks: number;
  logoUrl?: string;
}

export type KategoriBuku =
  | 'Pelajaran'
  | 'Fiksi / Cerita'
  | 'Ensiklopedia / Referensi'
  | 'Agama'
  | 'Sains & Teknologi'
  | 'Sejarah & Budaya'
  | 'Umum';

export type KondisiBuku = 'Baik' | 'Rusak Ringan' | 'Rusak Berat';

export type SumberBuku =
  | 'Dana BOS'
  | 'Hibah Dinas'
  | 'Sumbangan Komite/Siswa'
  | 'Pembelian Mandiri';

export interface Buku {
  id: string;
  isbn: string;
  ddc: string;
  judul: string;
  penulis: string;
  penerbit: string;
  tahun: number;
  kategori: KategoriBuku;
  rak: string;
  sumber: SumberBuku;
  totalEksemplar: number;
  stok: number;
  kondisi: KondisiBuku;
  sinopsis?: string;
}

export interface Anggota {
  id: string;
  nisnNip: string;
  nama: string;
  jenis: 'Siswa' | 'Guru' | 'Staf';
  jenisKelamin: 'L' | 'P';
  kelas: string;
  telepon: string;
  tglDaftar: string;
  status: 'Aktif' | 'Non-Aktif';
}

export interface Peminjaman {
  id: string;
  anggotaId: string;
  bukuId: string;
  tglPinjam: string;
  tglTempo: string;
  tglKembali?: string;
  petugas: string;
  status: 'Dipinjam' | 'Kembali';
  perpanjanganCount: number;
  hariTerlambat?: number;
  denda?: number;
  statusDenda?: 'Tidak Ada' | 'Lunas' | 'Belum Lunas' | 'Bebas Denda';
  kondisiKembali?: 'Baik' | 'Rusak Ringan' | 'Rusak Berat' | 'Hilang';
  catatan?: string;
}

export interface Kunjungan {
  id: string;
  tanggal: string;
  anggotaId?: string;
  nama: string;
  jenis: 'Siswa' | 'Guru' | 'Tamu';
  kelas: string;
  keperluan: string;
}

export type JenisInventaris =
  | 'Pengadaan Baru'
  | 'Rusak Ringan'
  | 'Rusak Berat'
  | 'Hilang'
  | 'Perbaikan Selesai';

export interface Inventaris {
  id: string;
  tanggal: string;
  bukuId?: string;
  judul: string;
  jenis: JenisInventaris;
  jumlah: number;
  sumberDana?: string;
  ket: string;
  petugas?: string;
}

export type TabId =
  | 'dashboard'
  | 'opac'
  | 'buku'
  | 'anggota'
  | 'peminjaman'
  | 'pengembalian'
  | 'kunjungan'
  | 'inventaris'
  | 'laporan'
  | 'pengaturan';
