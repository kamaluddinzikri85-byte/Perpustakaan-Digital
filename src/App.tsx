import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Award,
  BookMarked,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  Filter,
  HandHeart,
  IdCard,
  Layers,
  LayoutDashboard,
  Menu,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Search,
  Settings,
  Tag,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Anggota,
  Buku,
  Inventaris,
  JenisInventaris,
  KategoriBuku,
  KondisiBuku,
  Kunjungan,
  Peminjaman,
  SchoolSettings,
  SumberBuku,
  TabId,
} from './types/library';
import {
  DDC_CLASSES,
  defaultAnggota,
  defaultBuku,
  defaultInventaris,
  defaultKunjungan,
  defaultPeminjaman,
  defaultSettings,
  getCallNumber,
} from './data/defaultData';
import {
  PrintLabelModal,
  PrintMemberCardModal,
  PrintReceiptModal,
} from './components/PrintModals';
import { DashboardCharts } from './components/DashboardCharts';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { DdcSmartHelper } from './components/DdcSmartHelper';
import { DdcExplorerModal } from './components/DdcExplorerModal';

type ReportType =
  | 'buku'
  | 'peminjaman'
  | 'denda'
  | 'anggota'
  | 'kunjungan'
  | 'inventaris';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Persistent State (Compatible with original localStorage keys)
  const [settings, setSettings] = useState<SchoolSettings>(() => {
    const saved = loadFromStorage<Partial<SchoolSettings>>('perpus_settings', {});
    return { ...defaultSettings, ...saved };
  });

  const [bukuList, setBukuList] = useState<Buku[]>(() => {
    const saved = loadFromStorage<Partial<Buku>[]>('perpus_buku', defaultBuku);
    return saved.map((b, i) => ({
      id: b.id || `BK${String(i + 1).padStart(3, '0')}`,
      isbn: b.isbn || '978-602-000-000-0',
      ddc: b.ddc || '000',
      judul: b.judul || 'Tanpa Judul',
      penulis: b.penulis || '-',
      penerbit: b.penerbit || '-',
      tahun: Number(b.tahun) || 2024,
      kategori: (b.kategori as KategoriBuku) || 'Pelajaran',
      rak: b.rak || 'Rak 1',
      sumber: (b.sumber as SumberBuku) || 'Dana BOS',
      totalEksemplar: Number(b.totalEksemplar ?? b.stok ?? 1),
      stok: Number(b.stok ?? 1),
      kondisi: (b.kondisi as KondisiBuku) || 'Baik',
      sinopsis: b.sinopsis || '',
    }));
  });

  const [anggotaList, setAnggotaList] = useState<Anggota[]>(() => {
    const saved = loadFromStorage<Partial<Anggota>[]>(
      'perpus_anggota',
      defaultAnggota
    );
    return saved.map((a, i) => ({
      id: a.id || `AGT${String(i + 1).padStart(3, '0')}`,
      nisnNip: a.nisnNip || `0145000${i + 10}`,
      nama: a.nama || 'Anggota',
      jenis:
        a.jenis ||
        (a.kelas?.toLowerCase().includes('guru') ? 'Guru' : 'Siswa'),
      jenisKelamin: a.jenisKelamin || 'L',
      kelas: a.kelas || 'Kelas 6A',
      telepon: a.telepon || '-',
      tglDaftar: a.tglDaftar || '2026-07-15',
      status: a.status || 'Aktif',
    }));
  });

  const [peminjamanList, setPeminjamanList] = useState<Peminjaman[]>(() => {
    const saved = loadFromStorage<Partial<Peminjaman>[]>(
      'perpus_peminjaman',
      defaultPeminjaman
    );
    return saved.map((p, i) => ({
      id: p.id || `TRX-${101 + i}`,
      anggotaId: p.anggotaId || 'AGT001',
      bukuId: p.bukuId || 'BK001',
      tglPinjam: p.tglPinjam || '2026-10-01',
      tglTempo: p.tglTempo || '2026-10-08',
      tglKembali: p.tglKembali,
      petugas: p.petugas || defaultSettings.petugasName,
      status: p.status || 'Dipinjam',
      perpanjanganCount: Number(p.perpanjanganCount || 0),
      hariTerlambat: Number(p.hariTerlambat || 0),
      denda: Number(p.denda || 0),
      statusDenda: p.statusDenda || 'Tidak Ada',
      kondisiKembali: p.kondisiKembali || 'Baik',
      catatan: p.catatan || '',
    }));
  });

  const [kunjunganList, setKunjunganList] = useState<Kunjungan[]>(() => {
    const saved = loadFromStorage<Partial<Kunjungan>[]>(
      'perpus_kunjungan',
      defaultKunjungan
    );
    return saved.map((k, i) => ({
      id: k.id || `KNJ-${String(i + 1).padStart(3, '0')}`,
      tanggal: k.tanggal || '2026-10-11 08:00',
      anggotaId: k.anggotaId,
      nama: k.nama || 'Pengunjung',
      jenis:
        k.jenis ||
        (k.kelas?.toLowerCase().includes('guru') ? 'Guru' : 'Siswa'),
      kelas: k.kelas || 'Kelas 6A',
      keperluan: k.keperluan || 'Membaca Buku Paket / Referensi',
    }));
  });

  const [inventarisList, setInventarisList] = useState<Inventaris[]>(() => {
    const saved = loadFromStorage<Partial<Inventaris>[]>(
      'perpus_inventaris',
      defaultInventaris
    );
    return saved.map((inv, i) => ({
      id: inv.id || `INV-${String(i + 1).padStart(3, '0')}`,
      tanggal: inv.tanggal || '2026-10-01',
      bukuId: inv.bukuId,
      judul: inv.judul || '-',
      jenis: (inv.jenis as JenisInventaris) || 'Pengadaan Baru',
      jumlah: Number(inv.jumlah || 1),
      sumberDana: inv.sumberDana || '-',
      ket: inv.ket || '-',
      petugas: inv.petugas || defaultSettings.petugasName,
    }));
  });

  // Save to localStorage on state changes
  useEffect(() => {
    localStorage.setItem('perpus_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('perpus_buku', JSON.stringify(bukuList));
  }, [bukuList]);

  useEffect(() => {
    localStorage.setItem('perpus_anggota', JSON.stringify(anggotaList));
  }, [anggotaList]);

  useEffect(() => {
    localStorage.setItem('perpus_peminjaman', JSON.stringify(peminjamanList));
  }, [peminjamanList]);

  useEffect(() => {
    localStorage.setItem('perpus_kunjungan', JSON.stringify(kunjunganList));
  }, [kunjunganList]);

  useEffect(() => {
    localStorage.setItem('perpus_inventaris', JSON.stringify(inventarisList));
  }, [inventarisList]);

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);

  // Notification & Confirmation Modal State
  const [dialog, setDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'confirm';
    onConfirm?: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    type: 'success',
  });

  const showNotification = (
    title: string,
    message: string,
    type: 'success' | 'error' = 'success'
  ) => {
    setDialog({ open: true, title, message, type });
  };

  const showConfirm = (
    title: string,
    message: string,
    onConfirm: () => void
  ) => {
    setDialog({ open: true, title, message, type: 'confirm', onConfirm });
  };

  // Search & Filters
  const [searchBuku, setSearchBuku] = useState('');
  const [filterKategoriBuku, setFilterKategoriBuku] = useState('');
  const [filterKondisiBuku, setFilterKondisiBuku] = useState('');

  const [searchOpac, setSearchOpac] = useState('');
  const [filterOpacKategori, setFilterOpacKategori] = useState('');
  const [filterOpacKetersediaan, setFilterOpacKetersediaan] = useState<
    'all' | 'available'
  >('all');

  const [searchAnggota, setSearchAnggota] = useState('');
  const [filterStatusAnggota, setFilterStatusAnggota] = useState('');
  const [filterJenisAnggota, setFilterJenisAnggota] = useState('');

  const [searchPeminjaman, setSearchPeminjaman] = useState('');
  const [filterStatusPeminjaman, setFilterStatusPeminjaman] = useState<
    'all' | 'Dipinjam' | 'Terlambat' | 'Kembali'
  >('all');

  const [searchKunjungan, setSearchKunjungan] = useState('');
  const [searchInventaris, setSearchInventaris] = useState('');
  const [filterJenisInventaris, setFilterJenisInventaris] = useState('');

  // Return Module State
  const [selectedReturnTrxId, setSelectedReturnTrxId] = useState('');
  const [returnKondisi, setReturnKondisi] = useState<
    'Baik' | 'Rusak Ringan' | 'Rusak Berat' | 'Hilang'
  >('Baik');
  const [returnFinePaid, setReturnFinePaid] = useState<
    'Lunas' | 'Belum Lunas' | 'Bebas Denda'
  >('Lunas');
  const [returnCatatan, setReturnCatatan] = useState('');

  // Report Module State
  const [reportType, setReportType] = useState<ReportType>('buku');

  // Print Modals State
  const [printLabelBooks, setPrintLabelBooks] = useState<Buku[] | null>(null);
  const [printCardMembers, setPrintCardMembers] = useState<Anggota[] | null>(
    null
  );
  const [printReceiptTrx, setPrintReceiptTrx] = useState<Peminjaman | null>(
    null
  );

  // CRUD Form Modals State
  const [bukuModalOpen, setBukuModalOpen] = useState(false);
  const [editingBuku, setEditingBuku] = useState<Buku | null>(null);

  const [anggotaModalOpen, setAnggotaModalOpen] = useState(false);
  const [editingAnggota, setEditingAnggota] = useState<Anggota | null>(null);

  const [peminjamanModalOpen, setPeminjamanModalOpen] = useState(false);
  const [editingPeminjaman, setEditingPeminjaman] = useState<Peminjaman | null>(null);
  const [preselectedBukuId, setPreselectedBukuId] = useState<string>('');

  const [editingPengembalian, setEditingPengembalian] = useState<Peminjaman | null>(null);
  const [pengembalianEditModalOpen, setPengembalianEditModalOpen] = useState(false);

  const [kunjunganModalOpen, setKunjunganModalOpen] = useState(false);
  const [editingKunjungan, setEditingKunjungan] = useState<Kunjungan | null>(null);

  const [inventarisModalOpen, setInventarisModalOpen] = useState(false);
  const [editingInventaris, setEditingInventaris] = useState<Inventaris | null>(null);

  // Barcode Scanner State
  const [barcodeModalOpen, setBarcodeModalOpen] = useState(false);
  const [barcodeModalMode, setBarcodeModalMode] = useState<
    'universal' | 'sirkulasi' | 'presensi' | 'opac'
  >('sirkulasi');
  const [modalSelectedAnggotaId, setModalSelectedAnggotaId] = useState('');
  const [modalSelectedBukuId, setModalSelectedBukuId] = useState('');
  const [ddcExplorerOpen, setDdcExplorerOpen] = useState(false);

  // Global F2 keyboard shortcut to toggle Barcode Scanner
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setBarcodeModalMode('sirkulasi');
        setBarcodeModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Helper to check if a loan is overdue
  const isLoanOverdue = (p: Peminjaman) =>
    p.status === 'Dipinjam' && p.tglTempo < todayStr;

  const calculateLateDays = (tglTempo: string, refDateStr = todayStr) => {
    const tempo = new Date(tglTempo);
    const ref = new Date(refDateStr);
    const diffMs = ref.getTime() - tempo.getTime();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  // Computed Statistics
  const stats = useMemo(() => {
    const totalJudul = bukuList.length;
    const totalStokTersedia = bukuList.reduce(
      (sum, b) => sum + Number(b.stok),
      0
    );
    const totalEksemplar = bukuList.reduce(
      (sum, b) => sum + Number(b.totalEksemplar || b.stok),
      0
    );
    const anggotaAktif = anggotaList.filter((a) => a.status === 'Aktif').length;
    const activeLoans = peminjamanList.filter((p) => p.status === 'Dipinjam');
    const overdueLoans = activeLoans.filter((p) => p.tglTempo < todayStr);
    const kunjunganHariIni = kunjunganList.filter((k) =>
      k.tanggal.startsWith(todayStr)
    ).length;
    const totalKasDenda = peminjamanList
      .filter((p) => p.statusDenda === 'Lunas')
      .reduce((sum, p) => sum + Number(p.denda || 0), 0);

    return {
      totalJudul,
      totalStokTersedia,
      totalEksemplar,
      anggotaAktif,
      sedangDipinjam: activeLoans.length,
      terlambat: overdueLoans.length,
      kunjunganHariIni,
      totalKasDenda,
      overdueLoans,
    };
  }, [bukuList, anggotaList, peminjamanList, kunjunganList, todayStr]);

  // Top Readers (Sahabat Perpustakaan)
  const topReaders = useMemo(() => {
    const counts: Record<string, { loans: number; visits: number }> = {};
    anggotaList.forEach((a) => {
      counts[a.id] = { loans: 0, visits: 0 };
    });
    peminjamanList.forEach((p) => {
      if (counts[p.anggotaId]) counts[p.anggotaId].loans += 1;
    });
    kunjunganList.forEach((k) => {
      if (k.anggotaId && counts[k.anggotaId]) {
        counts[k.anggotaId].visits += 1;
      } else {
        const found = anggotaList.find(
          (a) => a.nama.toLowerCase() === k.nama.toLowerCase()
        );
        if (found && counts[found.id]) counts[found.id].visits += 1;
      }
    });

    return anggotaList
      .map((a) => ({
        anggota: a,
        loans: counts[a.id]?.loans || 0,
        visits: counts[a.id]?.visits || 0,
        score: (counts[a.id]?.loans || 0) * 2 + (counts[a.id]?.visits || 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [anggotaList, peminjamanList, kunjunganList]);

  // Filtered Lists
  const filteredBuku = useMemo(() => {
    const q = searchBuku.toLowerCase();
    return bukuList.filter((b) => {
      const matchSearch =
        b.judul.toLowerCase().includes(q) ||
        b.penulis.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.ddc.toLowerCase().includes(q);
      const matchKat = !filterKategoriBuku || b.kategori === filterKategoriBuku;
      const matchKon = !filterKondisiBuku || b.kondisi === filterKondisiBuku;
      return matchSearch && matchKat && matchKon;
    });
  }, [bukuList, searchBuku, filterKategoriBuku, filterKondisiBuku]);

  const filteredOpac = useMemo(() => {
    const q = searchOpac.toLowerCase();
    return bukuList.filter((b) => {
      const matchSearch =
        b.judul.toLowerCase().includes(q) ||
        b.penulis.toLowerCase().includes(q) ||
        b.penerbit.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.ddc.toLowerCase().includes(q) ||
        (b.sinopsis || '').toLowerCase().includes(q);
      const matchKat = !filterOpacKategori || b.kategori === filterOpacKategori;
      const matchAvail =
        filterOpacKetersediaan === 'all' || (b.stok > 0 && b.kondisi !== 'Rusak Berat');
      return matchSearch && matchKat && matchAvail;
    });
  }, [bukuList, searchOpac, filterOpacKategori, filterOpacKetersediaan]);

  const filteredAnggota = useMemo(() => {
    const q = searchAnggota.toLowerCase();
    return anggotaList.filter((a) => {
      const matchSearch =
        a.nama.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.nisnNip.toLowerCase().includes(q) ||
        a.kelas.toLowerCase().includes(q);
      const matchStatus =
        !filterStatusAnggota || a.status === filterStatusAnggota;
      const matchJenis = !filterJenisAnggota || a.jenis === filterJenisAnggota;
      return matchSearch && matchStatus && matchJenis;
    });
  }, [anggotaList, searchAnggota, filterStatusAnggota, filterJenisAnggota]);

  const filteredPeminjaman = useMemo(() => {
    const q = searchPeminjaman.toLowerCase();
    return [...peminjamanList].reverse().filter((p) => {
      const ang = anggotaList.find((a) => a.id === p.anggotaId);
      const buk = bukuList.find((b) => b.id === p.bukuId);
      const matchSearch =
        p.id.toLowerCase().includes(q) ||
        (ang?.nama || '').toLowerCase().includes(q) ||
        (buk?.judul || '').toLowerCase().includes(q) ||
        p.bukuId.toLowerCase().includes(q) ||
        p.anggotaId.toLowerCase().includes(q);

      if (filterStatusPeminjaman === 'Dipinjam') {
        return matchSearch && p.status === 'Dipinjam';
      }
      if (filterStatusPeminjaman === 'Terlambat') {
        return matchSearch && isLoanOverdue(p);
      }
      if (filterStatusPeminjaman === 'Kembali') {
        return matchSearch && p.status === 'Kembali';
      }
      return matchSearch;
    });
  }, [peminjamanList, anggotaList, bukuList, searchPeminjaman, filterStatusPeminjaman, todayStr]);

  const filteredKunjungan = useMemo(() => {
    const q = searchKunjungan.toLowerCase();
    return [...kunjunganList].reverse().filter(
      (k) =>
        k.nama.toLowerCase().includes(q) ||
        k.kelas.toLowerCase().includes(q) ||
        k.keperluan.toLowerCase().includes(q) ||
        k.tanggal.toLowerCase().includes(q)
    );
  }, [kunjunganList, searchKunjungan]);

  const filteredInventaris = useMemo(() => {
    const q = searchInventaris.toLowerCase();
    return [...inventarisList].reverse().filter((inv) => {
      const matchSearch =
        inv.judul.toLowerCase().includes(q) ||
        inv.ket.toLowerCase().includes(q) ||
        inv.tanggal.includes(q);
      const matchJenis =
        !filterJenisInventaris || inv.jenis === filterJenisInventaris;
      return matchSearch && matchJenis;
    });
  }, [inventarisList, searchInventaris, filterJenisInventaris]);

  // Handlers: Reset & Backup/Restore
  const handleResetDefault = () => {
    showConfirm(
      'Muat Ulang Data Standar',
      'Apakah Anda yakin ingin mengembalikan seluruh data buku, anggota, dan transaksi ke data awal SDN Duri Pulo 04?',
      () => {
        setSettings(defaultSettings);
        setBukuList(defaultBuku);
        setAnggotaList(defaultAnggota);
        setPeminjamanList(defaultPeminjaman);
        setKunjunganList(defaultKunjungan);
        setInventarisList(defaultInventaris);
        showNotification(
          'Data Dimuat Ulang',
          'Seluruh data berhasil dikembalikan ke pengaturan contoh standar.'
        );
      }
    );
  };

  const handleBackupJSON = () => {
    const backupPayload = {
      exportedAt: new Date().toISOString(),
      version: '3.0-SNP',
      settings,
      bukuList,
      anggotaList,
      peminjamanList,
      kunjunganList,
      inventarisList,
    };
    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_Perpustakaan_${settings.schoolName.replace(/\s+/g, '_')}_${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification(
      'Backup Berhasil',
      'File cadangan basis data (.json) telah berhasil diunduh.'
    );
  };

  const handleRestoreJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result || '{}'));
        if (parsed.bukuList && parsed.anggotaList) {
          if (parsed.settings) setSettings({ ...defaultSettings, ...parsed.settings });
          setBukuList(parsed.bukuList);
          setAnggotaList(parsed.anggotaList);
          if (parsed.peminjamanList) setPeminjamanList(parsed.peminjamanList);
          if (parsed.kunjunganList) setKunjunganList(parsed.kunjunganList);
          if (parsed.inventarisList) setInventarisList(parsed.inventarisList);
          showNotification(
            'Restore Berhasil',
            'Data perpustakaan berhasil dipulihkan dari file cadangan.'
          );
        } else {
          showNotification(
            'Format Tidak Valid',
            'File JSON yang dipilih bukan format cadangan Sistem Perpustakaan.',
            'error'
          );
        }
      } catch {
        showNotification(
          'Gagal Membaca File',
          'Pastikan file yang diunggah adalah file .json yang valid.',
          'error'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Handlers: Buku CRUD
  const openAddBuku = () => {
    const nextNum = bukuList.length + 1;
    setEditingBuku({
      id: `BK${String(nextNum).padStart(3, '0')}`,
      isbn: '978-602-',
      ddc: '500',
      judul: '',
      penulis: '',
      penerbit: '',
      tahun: new Date().getFullYear(),
      kategori: 'Pelajaran',
      rak: 'Rak 1A',
      sumber: 'Dana BOS',
      totalEksemplar: 5,
      stok: 5,
      kondisi: 'Baik',
      sinopsis: '',
    });
    setBukuModalOpen(true);
  };

  const handleSaveBuku = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingBuku) return;
    const exists = bukuList.some((b) => b.id === editingBuku.id);
    if (exists) {
      setBukuList((prev) =>
        prev.map((b) => (b.id === editingBuku.id ? editingBuku : b))
      );
    } else {
      setBukuList((prev) => [...prev, editingBuku]);
    }
    setBukuModalOpen(false);
    setEditingBuku(null);
    showNotification('Tersimpan', 'Data katalog buku berhasil disimpan.');
  };

  const handleDeleteBuku = (id: string) => {
    const hasActiveLoan = peminjamanList.some(
      (p) => p.bukuId === id && p.status === 'Dipinjam'
    );
    if (hasActiveLoan) {
      showNotification(
        'Tidak Dapat Dihapus',
        'Buku ini sedang dalam status dipinjam oleh anggota. Selesaikan pengembalian terlebih dahulu.',
        'error'
      );
      return;
    }
    showConfirm(
      'Hapus Data Buku',
      `Apakah Anda yakin ingin menghapus buku [${id}] dari katalog perpustakaan?`,
      () => {
        setBukuList((prev) => prev.filter((b) => b.id !== id));
        showNotification('Terhapus', 'Data buku telah dihapus dari katalog.');
      }
    );
  };

  // Handlers: Anggota CRUD
  const openAddAnggota = () => {
    const nextNum = anggotaList.length + 1;
    setEditingAnggota({
      id: `AGT${String(nextNum).padStart(3, '0')}`,
      nisnNip: '',
      nama: '',
      jenis: 'Siswa',
      jenisKelamin: 'L',
      kelas: 'Kelas 6A',
      telepon: '',
      tglDaftar: todayStr,
      status: 'Aktif',
    });
    setAnggotaModalOpen(true);
  };

  const handleSaveAnggota = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingAnggota) return;
    const exists = anggotaList.some((a) => a.id === editingAnggota.id);
    if (exists) {
      setAnggotaList((prev) =>
        prev.map((a) => (a.id === editingAnggota.id ? editingAnggota : a))
      );
    } else {
      setAnggotaList((prev) => [...prev, editingAnggota]);
    }
    setAnggotaModalOpen(false);
    setEditingAnggota(null);
    showNotification('Tersimpan', 'Data anggota perpustakaan berhasil disimpan.');
  };

  const handleDeleteAnggota = (id: string) => {
    const hasActiveLoan = peminjamanList.some(
      (p) => p.anggotaId === id && p.status === 'Dipinjam'
    );
    if (hasActiveLoan) {
      showNotification(
        'Tidak Dapat Dihapus',
        'Anggota ini masih memiliki tanggungan peminjaman buku aktif.',
        'error'
      );
      return;
    }
    showConfirm(
      'Hapus Anggota',
      `Apakah Anda yakin ingin menghapus data anggota [${id}]?`,
      () => {
        setAnggotaList((prev) => prev.filter((a) => a.id !== id));
        showNotification('Terhapus', 'Data anggota berhasil dihapus.');
      }
    );
  };

  // Handlers: Peminjaman & Perpanjangan
  const handleCreatePeminjaman = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const anggotaId = (form.elements.namedItem('anggotaId') as HTMLSelectElement)
      .value;
    const bukuId = (form.elements.namedItem('bukuId') as HTMLSelectElement).value;
    const tglPinjam = (form.elements.namedItem('tglPinjam') as HTMLInputElement)
      .value;
    const tglTempo = (form.elements.namedItem('tglTempo') as HTMLInputElement)
      .value;
    const catatan = (form.elements.namedItem('catatan') as HTMLInputElement)
      .value;

    const buku = bukuList.find((b) => b.id === bukuId);
    if (!buku || buku.stok <= 0) {
      showNotification(
        'Stok Habis',
        'Stok buku yang dipilih sedang kosong dan tidak dapat dipinjam.',
        'error'
      );
      return;
    }

    const activeMemberLoans = peminjamanList.filter(
      (p) => p.anggotaId === anggotaId && p.status === 'Dipinjam'
    );
    if (activeMemberLoans.length >= settings.maxLoanBooks) {
      showNotification(
        'Batas Pinjaman Tercapai',
        `Anggota ini sedang meminjam ${activeMemberLoans.length} buku (Maksimal ${settings.maxLoanBooks} buku per anggota).`,
        'error'
      );
      return;
    }

    const newTrx: Peminjaman = {
      id: `TRX-${101 + peminjamanList.length}`,
      anggotaId,
      bukuId,
      tglPinjam,
      tglTempo,
      petugas: settings.petugasName,
      status: 'Dipinjam',
      perpanjanganCount: 0,
      catatan,
    };

    setBukuList((prev) =>
      prev.map((b) => (b.id === bukuId ? { ...b, stok: b.stok - 1 } : b))
    );
    setPeminjamanList((prev) => [...prev, newTrx]);
    setPeminjamanModalOpen(false);
    setPreselectedBukuId('');
    showNotification(
      'Transaksi Berhasil',
      `Peminjaman [${newTrx.id}] berhasil dicatat dan stok buku otomatis berkurang.`
    );
  };

  const handleFastLoan = (anggotaId: string, bukuId: string) => {
    const buku = bukuList.find((b) => b.id === bukuId);
    const anggota = anggotaList.find((a) => a.id === anggotaId);
    if (!buku || !anggota) return;

    if (buku.stok <= 0) {
      showNotification(
        'Stok Habis',
        `Buku "${buku.judul}" sedang habis tidak dapat dipinjam.`,
        'error'
      );
      return;
    }

    const activeMemberLoans = peminjamanList.filter(
      (p) => p.anggotaId === anggotaId && p.status === 'Dipinjam'
    );
    if (activeMemberLoans.length >= settings.maxLoanBooks) {
      showNotification(
        'Batas Pinjaman Tercapai',
        `${anggota.nama} sudah meminjam ${activeMemberLoans.length} buku (Maksimal ${settings.maxLoanBooks} buku).`,
        'error'
      );
      return;
    }

    const d = new Date();
    d.setDate(d.getDate() + settings.maxLoanDays);
    const tempoStr = d.toISOString().split('T')[0];

    const newTrx: Peminjaman = {
      id: `TRX-${101 + peminjamanList.length}`,
      anggotaId,
      bukuId,
      tglPinjam: todayStr,
      tglTempo: tempoStr,
      petugas: settings.petugasName,
      status: 'Dipinjam',
      perpanjanganCount: 0,
      catatan: 'Peminjaman Kilat via Barcode Scanner',
    };

    setBukuList((prev) =>
      prev.map((b) =>
        b.id === bukuId ? { ...b, stok: Math.max(0, b.stok - 1) } : b
      )
    );
    setPeminjamanList((prev) => [newTrx, ...prev]);
    showNotification(
      'Peminjaman Kilat Berhasil',
      `[${newTrx.id}] "${buku.judul}" dipinjamkan kepada ${anggota.nama}.`
    );
  };

  const handleFastReturn = (trxId: string) => {
    const trx = peminjamanList.find((p) => p.id === trxId);
    if (!trx || trx.status !== 'Dipinjam') return;

    const lateDays = calculateLateDays(trx.tglTempo, todayStr);
    const fine = lateDays * settings.fineRate;

    setBukuList((prev) =>
      prev.map((b) => (b.id === trx.bukuId ? { ...b, stok: b.stok + 1 } : b))
    );

    setPeminjamanList((prev) =>
      prev.map((p) =>
        p.id === trxId
          ? {
              ...p,
              status: 'Kembali',
              tglKembali: todayStr,
              hariTerlambat: lateDays,
              denda: fine,
              statusDenda: fine === 0 ? 'Tidak Ada' : 'Lunas',
              kondisiKembali: 'Baik',
              catatan: p.catatan
                ? `${p.catatan} (Kembali kilat barcode)`
                : 'Kembali kilat barcode',
            }
          : p
      )
    );
    showNotification(
      'Pengembalian Kilat Selesai',
      `Transaksi [${trxId}] berhasil dikembalikan dan stok buku diperbarui.`
    );
  };

  const handleRecordAttendanceFromScan = (anggota: Anggota) => {
    const now = new Date();
    const tglStr = `${now.toISOString().split('T')[0]} ${now
      .toTimeString()
      .substring(0, 5)}`;
    const newVisit: Kunjungan = {
      id: `KNJ-${String(kunjunganList.length + 1).padStart(3, '0')}`,
      tanggal: tglStr,
      anggotaId: anggota.id,
      nama: anggota.nama,
      jenis: anggota.jenis === 'Guru' ? 'Guru' : 'Siswa',
      kelas: anggota.kelas,
      keperluan: 'Presensi Kunjungan Mandiri Barcode',
    };
    setKunjunganList((prev) => [newVisit, ...prev]);
  };

  const handleExtendLoan = (trxId: string) => {
    const trx = peminjamanList.find((p) => p.id === trxId);
    if (!trx || trx.status !== 'Dipinjam') return;
    if (trx.perpanjanganCount >= 2) {
      showNotification(
        'Batas Perpanjangan',
        'Pinjaman ini sudah diperpanjang 2 kali dan tidak dapat diperpanjang lagi.',
        'error'
      );
      return;
    }

    const currentTempo = new Date(trx.tglTempo);
    currentTempo.setDate(currentTempo.getDate() + settings.maxLoanDays);
    const nextTempoStr = currentTempo.toISOString().split('T')[0];

    setPeminjamanList((prev) =>
      prev.map((p) =>
        p.id === trxId
          ? {
              ...p,
              tglTempo: nextTempoStr,
              perpanjanganCount: p.perpanjanganCount + 1,
            }
          : p
      )
    );
    showNotification(
      'Masa Pinjam Diperpanjang',
      `Batas pengembalian transaksi ${trxId} berhasil diperpanjang hingga ${nextTempoStr}.`
    );
  };

  const handleDeletePeminjaman = (trxId: string) => {
    const trx = peminjamanList.find((p) => p.id === trxId);
    if (!trx) return;
    showConfirm(
      'Hapus Transaksi Peminjaman',
      `Apakah Anda yakin ingin menghapus transaksi [${trxId}]? ${
        trx.status === 'Dipinjam'
          ? 'Karena statusnya masih dipinjam, stok buku akan otomatis dikembalikan (+1).'
          : ''
      }`,
      () => {
        if (trx.status === 'Dipinjam') {
          setBukuList((prev) =>
            prev.map((b) =>
              b.id === trx.bukuId ? { ...b, stok: b.stok + 1 } : b
            )
          );
        }
        setPeminjamanList((prev) => prev.filter((p) => p.id !== trxId));
        showNotification('Terhapus', `Transaksi [${trxId}] berhasil dihapus.`);
      }
    );
  };

  const handleSaveEditPeminjaman = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPeminjaman) return;

    const form = e.currentTarget;
    const anggotaId = (form.elements.namedItem('anggotaId') as HTMLSelectElement).value;
    const bukuId = (form.elements.namedItem('bukuId') as HTMLSelectElement).value;
    const tglPinjam = (form.elements.namedItem('tglPinjam') as HTMLInputElement).value;
    const tglTempo = (form.elements.namedItem('tglTempo') as HTMLInputElement).value;
    const status = ((form.elements.namedItem('status') as HTMLSelectElement | null)?.value || editingPeminjaman.status) as
      | 'Dipinjam'
      | 'Kembali';
    const catatan = (form.elements.namedItem('catatan') as HTMLInputElement)?.value || '';
    const petugas = (form.elements.namedItem('petugas') as HTMLInputElement | null)?.value || editingPeminjaman.petugas || settings.petugasName;

    const oldTrx = editingPeminjaman;

    // Adjust stock if book changed or status changed
    setBukuList((prev) => {
      let updated = [...prev];
      if (oldTrx.bukuId !== bukuId) {
        if (oldTrx.status === 'Dipinjam') {
          updated = updated.map((b) => (b.id === oldTrx.bukuId ? { ...b, stok: b.stok + 1 } : b));
        }
        if (status === 'Dipinjam') {
          updated = updated.map((b) => (b.id === bukuId ? { ...b, stok: Math.max(0, b.stok - 1) } : b));
        }
      } else if (oldTrx.status !== status) {
        if (status === 'Kembali') {
          updated = updated.map((b) => (b.id === bukuId ? { ...b, stok: b.stok + 1 } : b));
        } else if (status === 'Dipinjam') {
          updated = updated.map((b) => (b.id === bukuId ? { ...b, stok: Math.max(0, b.stok - 1) } : b));
        }
      }
      return updated;
    });

    setPeminjamanList((prev) =>
      prev.map((p) =>
        p.id === oldTrx.id
          ? {
              ...p,
              anggotaId,
              bukuId,
              tglPinjam,
              tglTempo,
              status,
              catatan,
              petugas,
            }
          : p
      )
    );

    setEditingPeminjaman(null);
    setPeminjamanModalOpen(false);
    showNotification('Tersimpan', `Transaksi [${oldTrx.id}] berhasil diperbarui.`);
  };

  // Handlers: Pengembalian & Denda
  const selectedReturnTrx = useMemo(
    () =>
      peminjamanList.find(
        (p) => p.id === selectedReturnTrxId && p.status === 'Dipinjam'
      ) || null,
    [peminjamanList, selectedReturnTrxId]
  );

  const returnCalculation = useMemo(() => {
    if (!selectedReturnTrx) return { lateDays: 0, fine: 0 };
    const lateDays = calculateLateDays(selectedReturnTrx.tglTempo, todayStr);
    const fine = lateDays * settings.fineRate;
    return { lateDays, fine };
  }, [selectedReturnTrx, todayStr, settings.fineRate]);

  const handleProcessReturn = () => {
    if (!selectedReturnTrx) {
      showNotification(
        'Pilih Transaksi',
        'Silakan pilih transaksi peminjaman aktif yang akan dikembalikan.',
        'error'
      );
      return;
    }

    const { lateDays, fine } = returnCalculation;
    const buku = bukuList.find((b) => b.id === selectedReturnTrx.bukuId);

    // Update book stock if not lost or heavily damaged
    if (returnKondisi === 'Baik' || returnKondisi === 'Rusak Ringan') {
      setBukuList((prev) =>
        prev.map((b) =>
          b.id === selectedReturnTrx.bukuId ? { ...b, stok: b.stok + 1 } : b
        )
      );
    }

    // Automatically log to inventory if returned damaged or lost
    if (returnKondisi !== 'Baik' && buku) {
      const newInv: Inventaris = {
        id: `INV-${String(inventarisList.length + 1).padStart(3, '0')}`,
        tanggal: todayStr,
        bukuId: buku.id,
        judul: buku.judul,
        jenis: returnKondisi,
        jumlah: 1,
        sumberDana: '-',
        ket: `Dikembalikan dalam kondisi ${returnKondisi} pada transaksi ${selectedReturnTrx.id}`,
        petugas: settings.petugasName,
      };
      setInventarisList((prev) => [...prev, newInv]);
    }

    const finalStatusDenda =
      fine === 0 ? 'Tidak Ada' : returnFinePaid;

    setPeminjamanList((prev) =>
      prev.map((p) =>
        p.id === selectedReturnTrx.id
          ? {
              ...p,
              status: 'Kembali',
              tglKembali: todayStr,
              hariTerlambat: lateDays,
              denda: fine,
              statusDenda: finalStatusDenda,
              kondisiKembali: returnKondisi,
              catatan: returnCatatan || p.catatan,
            }
          : p
      )
    );

    setSelectedReturnTrxId('');
    setReturnKondisi('Baik');
    setReturnCatatan('');
    showNotification(
      'Pengembalian Selesai',
      `Buku pada transaksi ${selectedReturnTrx.id} telah berhasil dikembalikan.`
    );
  };

  const handleMarkFinePaid = (trxId: string) => {
    setPeminjamanList((prev) =>
      prev.map((p) => (p.id === trxId ? { ...p, statusDenda: 'Lunas' } : p))
    );
    showNotification(
      'Denda Dilunasi',
      `Status pembayaran denda transaksi ${trxId} telah diperbarui menjadi Lunas.`
    );
  };

  const handleDeletePengembalian = (trxId: string) => {
    showConfirm(
      'Hapus Riwayat Pengembalian',
      `Apakah Anda yakin ingin menghapus data pengembalian transaksi [${trxId}] dari riwayat?`,
      () => {
        setPeminjamanList((prev) => prev.filter((p) => p.id !== trxId));
        showNotification('Terhapus', `Data pengembalian [${trxId}] berhasil dihapus.`);
      }
    );
  };

  const handleSaveEditPengembalian = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPengembalian) return;

    const form = e.currentTarget;
    const tglKembali = (form.elements.namedItem('tglKembali') as HTMLInputElement).value;
    const kondisiKembali = (form.elements.namedItem('kondisiKembali') as HTMLSelectElement).value as
      | 'Baik'
      | 'Rusak Ringan'
      | 'Rusak Berat'
      | 'Hilang';
    const denda = Number((form.elements.namedItem('denda') as HTMLInputElement).value);
    const statusDenda = (form.elements.namedItem('statusDenda') as HTMLSelectElement).value as
      | 'Tidak Ada'
      | 'Lunas'
      | 'Belum Lunas'
      | 'Bebas Denda';
    const catatan = (form.elements.namedItem('catatan') as HTMLInputElement).value;

    setPeminjamanList((prev) =>
      prev.map((p) =>
        p.id === editingPengembalian.id
          ? {
              ...p,
              tglKembali,
              kondisiKembali,
              denda,
              statusDenda,
              catatan,
            }
          : p
      )
    );

    setEditingPengembalian(null);
    setPengembalianEditModalOpen(false);
    showNotification(
      'Tersimpan',
      `Data pengembalian [${editingPengembalian.id}] berhasil diperbarui.`
    );
  };

  // Handlers: Kunjungan
  const handleSaveKunjungan = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const anggotaId = (form.elements.namedItem('anggotaId') as HTMLSelectElement)
      .value;
    const nama = (form.elements.namedItem('nama') as HTMLInputElement).value;
    const jenis = (form.elements.namedItem('jenis') as HTMLSelectElement)
      .value as 'Siswa' | 'Guru' | 'Tamu';
    const kelas = (form.elements.namedItem('kelas') as HTMLInputElement).value;
    const keperluan = (
      form.elements.namedItem('keperluan') as HTMLSelectElement
    ).value;

    if (editingKunjungan) {
      setKunjunganList((prev) =>
        prev.map((k) =>
          k.id === editingKunjungan.id
            ? {
                ...k,
                nama,
                jenis,
                kelas,
                keperluan,
                anggotaId: anggotaId || undefined,
              }
            : k
        )
      );
      setKunjunganModalOpen(false);
      setEditingKunjungan(null);
      showNotification(
        'Kunjungan Diperbarui',
        `Data kunjungan [${editingKunjungan.id}] berhasil diperbarui.`
      );
      return;
    }

    const now = new Date();
    const tglStr = `${now.toISOString().split('T')[0]} ${now
      .toTimeString()
      .substring(0, 5)}`;

    const newVisit: Kunjungan = {
      id: `KNJ-${String(kunjunganList.length + 1).padStart(3, '0')}`,
      tanggal: tglStr,
      anggotaId: anggotaId || undefined,
      nama,
      jenis,
      kelas,
      keperluan,
    };

    setKunjunganList((prev) => [...prev, newVisit]);
    setKunjunganModalOpen(false);
    showNotification(
      'Kunjungan Tercatat',
      `Kehadiran ${nama} (${kelas}) berhasil dicatat di Buku Tamu.`
    );
  };

  const handleDeleteKunjungan = (id: string) => {
    showConfirm(
      'Hapus Catatan Kunjungan',
      `Apakah Anda yakin ingin menghapus catatan kunjungan [${id}]?`,
      () => {
        setKunjunganList((prev) => prev.filter((item) => item.id !== id));
        showNotification('Terhapus', 'Catatan kunjungan berhasil dihapus.');
      }
    );
  };

  // Handlers: Inventaris
  const handleSaveInventaris = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const bukuId = (form.elements.namedItem('bukuId') as HTMLSelectElement)
      .value;
    const jenis = (form.elements.namedItem('jenis') as HTMLSelectElement)
      .value as JenisInventaris;
    const jumlah = Number(
      (form.elements.namedItem('jumlah') as HTMLInputElement).value
    );
    const sumberDana = (
      form.elements.namedItem('sumberDana') as HTMLInputElement
    ).value;
    const ket = (form.elements.namedItem('ket') as HTMLInputElement).value;

    const buku = bukuList.find((b) => b.id === bukuId);
    if (!buku) return;

    if (editingInventaris) {
      setInventarisList((prev) =>
        prev.map((inv) =>
          inv.id === editingInventaris.id
            ? {
                ...inv,
                bukuId: buku.id,
                judul: buku.judul,
                jenis,
                jumlah,
                sumberDana: sumberDana || '-',
                ket,
              }
            : inv
        )
      );
      setInventarisModalOpen(false);
      setEditingInventaris(null);
      showNotification(
        'Inventaris Diperbarui',
        `Catatan inventaris [${editingInventaris.id}] berhasil diperbarui.`
      );
      return;
    }

    if (jenis === 'Pengadaan Baru') {
      setBukuList((prev) =>
        prev.map((b) =>
          b.id === bukuId
            ? {
                ...b,
                stok: b.stok + jumlah,
                totalEksemplar: (b.totalEksemplar || b.stok) + jumlah,
              }
            : b
        )
      );
    } else if (jenis === 'Perbaikan Selesai') {
      setBukuList((prev) =>
        prev.map((b) =>
          b.id === bukuId ? { ...b, stok: b.stok + jumlah } : b
        )
      );
    } else if (jenis === 'Rusak Berat' || jenis === 'Hilang') {
      setBukuList((prev) =>
        prev.map((b) =>
          b.id === bukuId
            ? { ...b, stok: Math.max(0, b.stok - jumlah) }
            : b
        )
      );
    }

    const newInv: Inventaris = {
      id: `INV-${String(inventarisList.length + 1).padStart(3, '0')}`,
      tanggal: todayStr,
      bukuId: buku.id,
      judul: buku.judul,
      jenis,
      jumlah,
      sumberDana: sumberDana || '-',
      ket,
      petugas: settings.petugasName,
    };

    setInventarisList((prev) => [...prev, newInv]);
    setInventarisModalOpen(false);
    showNotification(
      'Inventaris Disimpan',
      'Catatan inventaris berhasil disimpan dan stok buku telah disesuaikan.'
    );
  };

  const handleDeleteInventaris = (id: string) => {
    showConfirm(
      'Hapus Catatan Inventaris',
      `Apakah Anda yakin ingin menghapus catatan inventaris [${id}]?`,
      () => {
        setInventarisList((prev) => prev.filter((inv) => inv.id !== id));
        showNotification('Terhapus', 'Catatan inventaris berhasil dihapus.');
      }
    );
  };

  // Handler: Export CSV Report
  const handleExportCSV = () => {
    let csv = '';
    if (reportType === 'buku') {
      csv =
        'Kode Buku,ISBN,DDC,Judul Buku,Penulis,Penerbit,Tahun,Kategori,Rak,Sumber,Total Eksemplar,Stok Tersedia,Kondisi\n';
      bukuList.forEach((b) => {
        csv += `"${b.id}","${b.isbn}","${b.ddc}","${b.judul}","${b.penulis}","${b.penerbit}",${b.tahun},"${b.kategori}","${b.rak}","${b.sumber}",${b.totalEksemplar},${b.stok},"${b.kondisi}"\n`;
      });
    } else if (reportType === 'peminjaman') {
      csv =
        'No Transaksi,ID Anggota,Nama Anggota,Kode Buku,Judul Buku,Tgl Pinjam,Batas Tempo,Tgl Kembali,Status,Denda (Rp)\n';
      peminjamanList.forEach((p) => {
        const ang = anggotaList.find((a) => a.id === p.anggotaId);
        const buk = bukuList.find((b) => b.id === p.bukuId);
        csv += `"${p.id}","${p.anggotaId}","${ang?.nama || '-'}","${p.bukuId}","${buk?.judul || '-'}","${p.tglPinjam}","${p.tglTempo}","${p.tglKembali || '-'}","${p.status}",${p.denda || 0}\n`;
      });
    } else if (reportType === 'denda') {
      csv =
        'No Transaksi,Nama Anggota,Judul Buku,Batas Tempo,Tgl Kembali,Keterlambatan (Hari),Total Denda (Rp),Status Pembayaran\n';
      peminjamanList
        .filter((p) => (p.denda && p.denda > 0) || isLoanOverdue(p))
        .forEach((p) => {
          const ang = anggotaList.find((a) => a.id === p.anggotaId);
          const buk = bukuList.find((b) => b.id === p.bukuId);
          const late =
            p.status === 'Dipinjam'
              ? calculateLateDays(p.tglTempo)
              : p.hariTerlambat || 0;
          const fineAmt =
            p.status === 'Dipinjam'
              ? late * settings.fineRate
              : p.denda || 0;
          csv += `"${p.id}","${ang?.nama || '-'}","${buk?.judul || '-'}","${p.tglTempo}","${p.tglKembali || 'Belum Kembali'}",${late},${fineAmt},"${p.statusDenda || 'Belum Lunas'}"\n`;
        });
    } else if (reportType === 'anggota') {
      csv = 'No Anggota,NISN / NIP,Nama Lengkap,Jenis,L/P,Kelas / Jabatan,Telepon,Tgl Daftar,Status\n';
      anggotaList.forEach((a) => {
        csv += `"${a.id}","${a.nisnNip}","${a.nama}","${a.jenis}","${a.jenisKelamin}","${a.kelas}","${a.telepon}","${a.tglDaftar}","${a.status}"\n`;
      });
    } else if (reportType === 'kunjungan') {
      csv = 'ID Kunjungan,Tanggal & Waktu,Nama Pengunjung,Jenis,Kelas / Jabatan,Keperluan\n';
      kunjunganList.forEach((k) => {
        csv += `"${k.id}","${k.tanggal}","${k.nama}","${k.jenis}","${k.kelas}","${k.keperluan}"\n`;
      });
    } else if (reportType === 'inventaris') {
      csv = 'ID Inventaris,Tanggal,Judul Buku,Jenis Status,Jumlah,Sumber Dana,Keterangan,Petugas\n';
      inventarisList.forEach((inv) => {
        csv += `"${inv.id}","${inv.tanggal}","${inv.judul}","${inv.jenis}",${inv.jumlah},"${inv.sumberDana || '-'}","${inv.ket}","${inv.petugas || '-'}"\n`;
      });
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan_${reportType.toUpperCase()}_${settings.schoolName.replace(/\s+/g, '_')}_${todayStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showNotification(
      'Ekspor CSV Berhasil',
      `Data laporan ${reportType} telah diunduh dalam format Excel/CSV.`
    );
  };

  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'opac',
      label: 'Katalog OPAC',
      icon: <Search className="w-4 h-4" />,
    },
    {
      id: 'buku',
      label: 'Data Buku & DDC',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'anggota',
      label: 'Data Anggota',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'peminjaman',
      label: 'Sirkulasi Pinjam',
      icon: <HandHeart className="w-4 h-4" />,
    },
    {
      id: 'pengembalian',
      label: 'Pengembalian & Denda',
      icon: <RotateCcw className="w-4 h-4" />,
    },
    {
      id: 'kunjungan',
      label: 'Buku Tamu Kunjungan',
      icon: <Clock className="w-4 h-4" />,
    },
    {
      id: 'inventaris',
      label: 'Inventaris & Pengadaan',
      icon: <Archive className="w-4 h-4" />,
    },
    {
      id: 'laporan',
      label: 'Laporan & Cetak',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'pengaturan',
      label: 'Pengaturan & Backup',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  const tabTitles: Record<TabId, string> = {
    dashboard: 'Dashboard Administrasi Perpustakaan',
    opac: 'Katalog Publik Online (OPAC)',
    buku: 'Manajemen Katalog Buku & Klasifikasi DDC',
    anggota: 'Manajemen Anggota & Kartu Perpustakaan',
    peminjaman: 'Sirkulasi Peminjaman & Perpanjangan Buku',
    pengembalian: 'Pengembalian Buku & Kas Denda',
    kunjungan: 'Buku Tamu & Statistik Kunjungan',
    inventaris: 'Inventaris Koleksi, Kerusakan & Pengadaan',
    laporan: 'Laporan Akreditasi & Cetak Dokumen Resmi',
    pengaturan: 'Pengaturan Identitas Sekolah & Cadangan Data',
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900">
      {/* SIDEBAR NAVIGATION */}
      <aside
        className={`${
          sidebarOpenMobile ? 'fixed inset-0 z-40 flex' : 'hidden'
        } md:flex md:static md:w-64 bg-slate-900 text-slate-300 flex-col shrink-0 no-print select-none`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl shrink-0">
              <BookMarked className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-white text-sm tracking-tight truncate">
                PERPUS DIGITAL
              </div>
              <div className="text-xs text-emerald-400 font-medium truncate">
                {settings.schoolName}
              </div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpenMobile(false)}
            className="md:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpenMobile(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
          <div className="font-mono text-slate-300 tabular-nums">
            NPP: {settings.npp}
          </div>
          <div>Standar Nasional Perpustakaan SD</div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER CONTRACT */}
        <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between gap-8 no-print shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpenMobile(true)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-bold text-slate-900 truncate">
              Perpustakaan / {tabTitles[activeTab]}
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:block text-right text-xs">
              <span className="text-slate-500">Petugas: </span>
              <span className="font-semibold text-slate-900">
                {settings.petugasName}
              </span>
              <span className="mx-1.5 text-slate-300">·</span>
              <span className="font-mono text-slate-600 tabular-nums">
                {todayStr}
              </span>
            </div>
            <button
              onClick={() => {
                setBarcodeModalMode('sirkulasi');
                setBarcodeModalOpen(true);
              }}
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border border-slate-700 shadow-2xs"
              title="Pemindai Barcode (Tekan F2)"
            >
              <ScanLine className="w-4 h-4 text-emerald-400" />
              <span>Scan Barcode</span>
              <span className="hidden lg:inline-block px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-mono">
                F2
              </span>
            </button>
            <button
              onClick={() => {
                setEditingPeminjaman(null);
                setPreselectedBukuId('');
                setPeminjamanModalOpen(true);
              }}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Pinjam Buku</span>
            </button>
          </div>
        </header>

        {/* CONTENT CONTAINER */}
        <div className="p-6 flex-1 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Hero Welcome Banner */}
              <div className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="max-w-2xl space-y-2">
                  <div className="text-xs font-mono text-emerald-400 tabular-nums">
                    NPSN {settings.npsn} · NPP {settings.npp} · {settings.schoolSub}
                  </div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                    Perpustakaan {settings.schoolName}
                  </h1>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Sistem administrasi sirkulasi koleksi buku berstandar DDC, kartu anggota
                    otomatis, cetak label punggung buku, buku tamu digital, serta laporan
                    akreditasi sekolah dasar.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    onClick={() => {
                      setBarcodeModalMode('sirkulasi');
                      setBarcodeModalOpen(true);
                    }}
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer shadow-md"
                  >
                    <ScanLine className="w-4 h-4 text-slate-950" />
                    <span>Scan Barcode Layanan</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditingPeminjaman(null);
                      setPreselectedBukuId('');
                      setPeminjamanModalOpen(true);
                    }}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Transaksi Peminjaman</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('opac')}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold rounded-xl text-xs border border-slate-700 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>Buka Katalog OPAC</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditingKunjungan(null);
                      setKunjunganModalOpen(true);
                    }}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold rounded-xl text-xs border border-slate-700 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Catat Kunjungan</span>
                  </button>
                </div>
              </div>

              {/* 6-Column KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">
                    Koleksi Tersedia
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                    {stats.totalStokTersedia}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
                    {stats.totalJudul} Judul · {stats.totalEksemplar} Eks
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">
                    Anggota Aktif
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                    {stats.anggotaAktif}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Siswa & Guru Terdaftar
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">
                    Sedang Dipinjam
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-amber-600 font-mono tabular-nums">
                    {stats.sedangDipinjam}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Sirkulasi Aktif
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">
                    Melewati Tempo
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-rose-600 font-mono tabular-nums">
                    {stats.terlambat}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Perlu Penagihan
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">
                    Kunjungan Hari Ini
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-emerald-600 font-mono tabular-nums">
                    {stats.kunjunganHariIni}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
                    Total {kunjunganList.length} Kunjungan
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">
                    Kas Denda Lunas
                  </div>
                  <div className="mt-1.5 text-xl font-bold text-slate-900 font-mono tabular-nums">
                    Rp {stats.totalKasDenda.toLocaleString('id-ID')}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
                    Tarif Rp {settings.fineRate.toLocaleString('id-ID')}/hari
                  </div>
                </div>
              </div>

              {/* Visualisasi Data Recharts: Statistik Peminjaman Bulanan & Tren Kunjungan */}
              <DashboardCharts
                peminjamanList={peminjamanList}
                kunjunganList={kunjunganList}
                bukuList={bukuList}
              />

              {/* Recent Loans & Top Readers */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Sirkulasi Peminjaman Terbaru
                      </h2>
                      <p className="text-xs text-slate-500">
                        Daftar transaksi sirkulasi terkini beserta batas waktu pengembalian.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('peminjaman')}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      Lihat Semua
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                        <tr>
                          <th className="py-3 px-4">No. TRX</th>
                          <th className="py-3 px-4">Peminjam</th>
                          <th className="py-3 px-4">Judul Buku</th>
                          <th className="py-3 px-4">Batas Tempo</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Aksi Cepat</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {[...peminjamanList]
                          .reverse()
                          .slice(0, 6)
                          .map((p) => {
                            const ang = anggotaList.find(
                              (a) => a.id === p.anggotaId
                            );
                            const buk = bukuList.find((b) => b.id === p.bukuId);
                            const overdue = isLoanOverdue(p);
                            return (
                              <tr key={p.id} className="hover:bg-slate-50">
                                <td className="py-3 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                                  {p.id}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="font-semibold text-slate-900">
                                    {ang?.nama || p.anggotaId}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {ang?.kelas || '-'}
                                  </div>
                                </td>
                                <td className="py-3 px-4 font-medium text-slate-800 max-w-[200px] truncate">
                                  {buk?.judul || p.bukuId}
                                </td>
                                <td className="py-3 px-4 font-mono tabular-nums">
                                  <span
                                    className={
                                      overdue
                                        ? 'text-rose-600 font-bold'
                                        : 'text-slate-700'
                                    }
                                  >
                                    {p.tglTempo}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  {p.status === 'Kembali' ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Kembali</span>
                                    </span>
                                  ) : overdue ? (
                                    <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                                      <AlertTriangle className="w-3.5 h-3.5" />
                                      <span>Terlambat</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                      <Clock className="w-3.5 h-3.5" />
                                      <span>Dipinjam</span>
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <div className="inline-flex items-center gap-1 justify-end">
                                    {p.status === 'Dipinjam' ? (
                                      <button
                                        onClick={() => {
                                          setSelectedReturnTrxId(p.id);
                                          setActiveTab('pengembalian');
                                        }}
                                        className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-[11px] font-medium cursor-pointer"
                                      >
                                        Kembalikan
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => setPrintReceiptTrx(p)}
                                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-medium cursor-pointer"
                                      >
                                        Bukti
                                      </button>
                                    )}
                                    <button
                                      onClick={() => {
                                        setEditingPeminjaman(p);
                                        setPeminjamanModalOpen(true);
                                      }}
                                      title="Edit Transaksi Peminjaman"
                                      className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeletePeminjaman(p.id)}
                                      title="Hapus Transaksi Peminjaman"
                                      className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Sahabat Perpustakaan / Top Readers & Quick Actions */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-amber-500" />
                          <span>Duta Baca / Anggota Teraktif</span>
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Peringkat literasi berdasarkan frekuensi pinjam & kunjungan.
                        </p>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {topReaders.map((item, idx) => (
                        <div
                          key={item.anggota.id}
                          className="py-2.5 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono font-bold text-slate-400 w-4 tabular-nums">
                              0{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                {item.anggota.nama}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {item.anggota.kelas} · {item.anggota.jenis}
                              </div>
                            </div>
                          </div>
                          <div className="text-right font-mono text-[11px] text-slate-600 tabular-nums shrink-0">
                            <span className="font-semibold text-emerald-700">
                              {item.loans} Pinjam
                            </span>{' '}
                            · {item.visits} Kunjungan
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setPrintLabelBooks(bukuList)}
                        className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>Cetak Label Buku</span>
                      </button>
                      <button
                        onClick={() =>
                          setPrintCardMembers(
                            anggotaList.filter((a) => a.status === 'Aktif')
                          )
                        }
                        className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <IdCard className="w-3.5 h-3.5" />
                        <span>Cetak Kartu Anggota</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. KATALOG OPAC */}
          {activeTab === 'opac' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Katalog Akses Publik Online (OPAC)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Telusuri koleksi buku perpustakaan, nomor panggil DDC, lokasi rak, dan
                      ketersediaan eksemplar di rak secara langsung.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
                    <button
                      onClick={() => setFilterOpacKetersediaan('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        filterOpacKetersediaan === 'all'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semua Koleksi ({bukuList.length})
                    </button>
                    <button
                      onClick={() => setFilterOpacKetersediaan('available')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        filterOpacKetersediaan === 'available'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Tersedia di Rak
                    </button>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1 relative flex items-center">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={searchOpac}
                      onChange={(e) => setSearchOpac(e.target.value)}
                      placeholder="Ketik judul buku, pengarang, topik, atau kode klasifikasi DDC..."
                      className="w-full pl-10 pr-28 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setBarcodeModalMode('opac');
                        setBarcodeModalOpen(true);
                      }}
                      className="absolute right-2 top-1.5 px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 shadow-2xs flex items-center gap-1 cursor-pointer transition-colors"
                      title="Scan Barcode / ISBN Buku Fisik"
                    >
                      <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Scan Barcode</span>
                    </button>
                  </div>
                  <select
                    value={filterOpacKategori}
                    onChange={(e) => setFilterOpacKategori(e.target.value)}
                    className="w-full md:w-56 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-600"
                  >
                    <option value="">Semua Kategori</option>
                    <option value="Pelajaran">Pelajaran</option>
                    <option value="Fiksi / Cerita">Fiksi / Cerita</option>
                    <option value="Ensiklopedia / Referensi">
                      Ensiklopedia / Referensi
                    </option>
                    <option value="Sains & Teknologi">Sains & Teknologi</option>
                    <option value="Sejarah & Budaya">Sejarah & Budaya</option>
                    <option value="Agama">Agama</option>
                    <option value="Umum">Umum</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredOpac.length === 0 ? (
                  <div className="col-span-2 bg-white p-12 rounded-xl border border-slate-200 text-center space-y-2">
                    <div className="text-sm font-bold text-slate-800">
                      Koleksi Tidak Ditemukan
                    </div>
                    <p className="text-xs text-slate-500">
                      Coba gunakan kata kunci judul atau nama penulis yang berbeda.
                    </p>
                  </div>
                ) : (
                  filteredOpac.map((b) => {
                    const call = getCallNumber(b);
                    const available = b.stok > 0 && b.kondisi !== 'Rusak Berat';
                    return (
                      <div
                        key={b.id}
                        className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                            <span>
                              [{b.id}] · DDC {call.full} · {b.kategori}
                            </span>
                            <span className="font-semibold text-slate-900">
                              Lokasi: {b.rak}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 leading-snug">
                            {b.judul}
                          </h3>
                          <div className="text-xs text-slate-600">
                            <span>{b.penulis}</span>
                            <span className="mx-1.5">·</span>
                            <span>
                              {b.penerbit} ({b.tahun})
                            </span>
                            <span className="mx-1.5">·</span>
                            <span className="font-mono tabular-nums">
                              ISBN {b.isbn}
                            </span>
                          </div>
                          {b.sinopsis && (
                            <p className="text-xs text-slate-500 leading-relaxed pt-1">
                              {b.sinopsis}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                          <div className="text-xs">
                            {available ? (
                              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold font-mono tabular-nums">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  Tersedia {b.stok} dari {b.totalEksemplar} Eks
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-rose-600 font-semibold">
                                <AlertTriangle className="w-4 h-4" />
                                <span>Sedang Dipinjam Semua / Tidak Tersedia</span>
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setPrintLabelBooks([b])}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer"
                            >
                              Label DDC
                            </button>
                            {available && (
                              <button
                                onClick={() => {
                                  setPreselectedBukuId(b.id);
                                  setPeminjamanModalOpen(true);
                                }}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                              >
                                Pinjam Buku
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* 3. DATA BUKU & DDC */}
          {activeTab === 'buku' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Manajemen Katalog Buku & Klasifikasi DDC
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola bibliografi buku, nomor panggil DDC, ISBN, lokasi rak, dan cetak
                    label punggung buku.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setPrintLabelBooks(filteredBuku)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak Semua Label ({filteredBuku.length})</span>
                  </button>
                  <button
                    onClick={openAddBuku}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Buku Baru</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Bar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchBuku}
                    onChange={(e) => setSearchBuku(e.target.value)}
                    placeholder="Cari berdasarkan kode buku, judul, penulis, ISBN, atau DDC..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <select
                  value={filterKategoriBuku}
                  onChange={(e) => setFilterKategoriBuku(e.target.value)}
                  className="w-full md:w-48 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                >
                  <option value="">Semua Kategori</option>
                  <option value="Pelajaran">Pelajaran</option>
                  <option value="Fiksi / Cerita">Fiksi / Cerita</option>
                  <option value="Ensiklopedia / Referensi">
                    Ensiklopedia / Referensi
                  </option>
                  <option value="Sains & Teknologi">Sains & Teknologi</option>
                  <option value="Sejarah & Budaya">Sejarah & Budaya</option>
                  <option value="Agama">Agama</option>
                  <option value="Umum">Umum</option>
                </select>
                <select
                  value={filterKondisiBuku}
                  onChange={(e) => setFilterKondisiBuku(e.target.value)}
                  className="w-full md:w-40 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                >
                  <option value="">Semua Kondisi</option>
                  <option value="Baik">Baik</option>
                  <option value="Rusak Ringan">Rusak Ringan</option>
                  <option value="Rusak Berat">Rusak Berat</option>
                </select>
              </div>

              {/* Book Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                      <tr>
                        <th className="py-3.5 px-4">Kode / No. Panggil</th>
                        <th className="py-3.5 px-4">Judul, Penulis & ISBN</th>
                        <th className="py-3.5 px-4">Penerbit / Thn</th>
                        <th className="py-3.5 px-4">Kategori & Sumber</th>
                        <th className="py-3.5 px-4">Rak</th>
                        <th className="py-3.5 px-4 text-right">Tersedia / Total</th>
                        <th className="py-3.5 px-4">Kondisi</th>
                        <th className="py-3.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredBuku.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="py-8 text-center text-slate-400"
                          >
                            Tidak ada data buku yang sesuai filter pencarian.
                          </td>
                        </tr>
                      ) : (
                        filteredBuku.map((b) => {
                          const call = getCallNumber(b);
                          return (
                            <tr key={b.id} className="hover:bg-slate-50">
                              <td className="py-3.5 px-4 font-mono tabular-nums">
                                <div className="font-bold text-slate-900">
                                  {b.id}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {call.full}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-slate-900">
                                  {b.judul}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {b.penulis} ·{' '}
                                  <span className="font-mono tabular-nums">
                                    ISBN {b.isbn}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-slate-700">
                                <div>{b.penerbit}</div>
                                <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                                  Tahun {b.tahun}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-medium text-slate-900">
                                  {b.kategori}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {b.sumber}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-mono font-semibold text-emerald-700">
                                {b.rak}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                <span className="font-bold text-slate-900">
                                  {b.stok}
                                </span>
                                <span className="text-slate-400">
                                  {' '}
                                  / {b.totalEksemplar}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`font-semibold ${
                                    b.kondisi === 'Baik'
                                      ? 'text-emerald-700'
                                      : b.kondisi === 'Rusak Ringan'
                                        ? 'text-amber-700'
                                        : 'text-rose-600'
                                  }`}
                                >
                                  {b.kondisi}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    onClick={() => setPrintLabelBooks([b])}
                                    title="Cetak Label Buku"
                                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                                  >
                                    <Tag className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingBuku(b);
                                      setBukuModalOpen(true);
                                    }}
                                    title="Edit Buku"
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteBuku(b.id)}
                                    title="Hapus Buku"
                                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. DATA ANGGOTA */}
          {activeTab === 'anggota' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Manajemen Data Anggota & Kartu Perpustakaan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola data keanggotaan siswa, guru, dan staf beserta pencetakan kartu
                    anggota berbarcode.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setPrintCardMembers(filteredAnggota)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <IdCard className="w-4 h-4" />
                    <span>Cetak Kartu ({filteredAnggota.length})</span>
                  </button>
                  <button
                    onClick={openAddAnggota}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Tambah Anggota</span>
                  </button>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchAnggota}
                    onChange={(e) => setSearchAnggota(e.target.value)}
                    placeholder="Cari berdasarkan nama anggota, nomor anggota, NISN/NIP, atau kelas..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <select
                  value={filterJenisAnggota}
                  onChange={(e) => setFilterJenisAnggota(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                >
                  <option value="">Semua Jenis</option>
                  <option value="Siswa">Siswa</option>
                  <option value="Guru">Guru</option>
                  <option value="Staf">Staf</option>
                </select>
                <select
                  value={filterStatusAnggota}
                  onChange={(e) => setFilterStatusAnggota(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                >
                  <option value="">Semua Status</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Non-Aktif">Non-Aktif</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                      <tr>
                        <th className="py-3.5 px-4">No. Anggota / NISN</th>
                        <th className="py-3.5 px-4">Nama Lengkap</th>
                        <th className="py-3.5 px-4">Kelas / Jabatan</th>
                        <th className="py-3.5 px-4">Kontak</th>
                        <th className="py-3.5 px-4 text-right">Pinjaman Aktif</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredAnggota.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-8 text-center text-slate-400"
                          >
                            Tidak ada data anggota ditemukan.
                          </td>
                        </tr>
                      ) : (
                        filteredAnggota.map((a) => {
                          const activeCount = peminjamanList.filter(
                            (p) =>
                              p.anggotaId === a.id && p.status === 'Dipinjam'
                          ).length;
                          const totalCount = peminjamanList.filter(
                            (p) => p.anggotaId === a.id
                          ).length;
                          return (
                            <tr key={a.id} className="hover:bg-slate-50">
                              <td className="py-3.5 px-4 font-mono tabular-nums">
                                <div className="font-bold text-slate-900">
                                  {a.id}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {a.nisnNip}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-slate-900">
                                  {a.nama}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {a.jenisKelamin === 'L'
                                    ? 'Laki-laki'
                                    : 'Perempuan'}{' '}
                                  · Terdaftar {a.tglDaftar}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-slate-800">
                                  {a.kelas}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {a.jenis}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                                {a.telepon || '-'}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                <span
                                  className={`font-bold ${
                                    activeCount > 0
                                      ? 'text-amber-700'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  {activeCount} Aktif
                                </span>
                                <span className="text-slate-400">
                                  {' '}
                                  ({totalCount} Total)
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`font-semibold ${
                                    a.status === 'Aktif'
                                      ? 'text-emerald-700'
                                      : 'text-slate-500'
                                  }`}
                                >
                                  {a.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    onClick={() => setPrintCardMembers([a])}
                                    title="Cetak Kartu Anggota"
                                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                                  >
                                    <IdCard className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingAnggota(a);
                                      setAnggotaModalOpen(true);
                                    }}
                                    title="Edit Anggota"
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAnggota(a.id)}
                                    title="Hapus Anggota"
                                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. PEMINJAMAN & PERPANJANGAN */}
          {activeTab === 'peminjaman' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Sirkulasi Peminjaman & Perpanjangan Masa Pinjam
                  </h2>
                  <p className="text-xs text-slate-500">
                    Maksimal peminjaman {settings.maxLoanBooks} buku per anggota dengan
                    durasi standar {settings.maxLoanDays} hari.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setBarcodeModalMode('sirkulasi');
                      setBarcodeModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs border border-slate-700"
                  >
                    <ScanLine className="w-4 h-4 text-emerald-400" />
                    <span>Scan Barcode Sirkulasi</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditingPeminjaman(null);
                      setPreselectedBukuId('');
                      setPeminjamanModalOpen(true);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Pinjam Buku Baru</span>
                  </button>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="w-full md:flex-1 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchPeminjaman}
                    onChange={(e) => setSearchPeminjaman(e.target.value)}
                    placeholder="Cari nomor transaksi, nama anggota, atau judul buku..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-stretch md:self-auto overflow-x-auto">
                  {(
                    [
                      { id: 'all', label: 'Semua' },
                      { id: 'Dipinjam', label: 'Sedang Dipinjam' },
                      { id: 'Terlambat', label: 'Terlambat' },
                      { id: 'Kembali', label: 'Sudah Kembali' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      onClick={() => setFilterStatusPeminjaman(st.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        filterStatusPeminjaman === st.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                      <tr>
                        <th className="py-3.5 px-4">No. Transaksi</th>
                        <th className="py-3.5 px-4">Anggota Peminjam</th>
                        <th className="py-3.5 px-4">Buku yang Dipinjam</th>
                        <th className="py-3.5 px-4">Tgl Pinjam</th>
                        <th className="py-3.5 px-4">Batas Tempo</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Aksi Sirkulasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredPeminjaman.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-8 text-center text-slate-400"
                          >
                            Tidak ada data transaksi peminjaman.
                          </td>
                        </tr>
                      ) : (
                        filteredPeminjaman.map((p) => {
                          const ang = anggotaList.find(
                            (a) => a.id === p.anggotaId
                          );
                          const buk = bukuList.find((b) => b.id === p.bukuId);
                          const overdue = isLoanOverdue(p);
                          return (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="py-3.5 px-4 font-mono tabular-nums">
                                <div className="font-bold text-slate-900">
                                  {p.id}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {p.petugas}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-slate-900">
                                  {ang?.nama || p.anggotaId}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {ang?.kelas || '-'} · {p.anggotaId}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-slate-900">
                                  {buk?.judul || p.bukuId}
                                </div>
                                <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                                  Kode: {p.bukuId}
                                  {p.perpanjanganCount > 0
                                    ? ` · Diperpanjang ${p.perpanjanganCount}x`
                                    : ''}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-mono text-slate-700 tabular-nums">
                                {p.tglPinjam}
                              </td>
                              <td className="py-3.5 px-4 font-mono tabular-nums">
                                <div
                                  className={
                                    overdue
                                      ? 'font-bold text-rose-600'
                                      : 'text-slate-800'
                                  }
                                >
                                  {p.tglTempo}
                                </div>
                                {overdue && (
                                  <div className="text-[10px] text-rose-600 font-semibold">
                                    Terlambat {calculateLateDays(p.tglTempo)} hari
                                  </div>
                                )}
                              </td>
                              <td className="py-3.5 px-4">
                                {p.status === 'Kembali' ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Kembali ({p.tglKembali})</span>
                                  </span>
                                ) : overdue ? (
                                  <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                    <span>Terlambat</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>Dipinjam</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    onClick={() => setPrintReceiptTrx(p)}
                                    title="Cetak Struk Bukti"
                                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium cursor-pointer"
                                  >
                                    Struk
                                  </button>
                                  {p.status === 'Dipinjam' && (
                                    <>
                                      <button
                                        onClick={() => handleExtendLoan(p.id)}
                                        title={`Perpanjang +${settings.maxLoanDays} Hari`}
                                        className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md font-semibold cursor-pointer"
                                      >
                                        +Perpanjang
                                      </button>
                                      <button
                                        onClick={() => {
                                          setSelectedReturnTrxId(p.id);
                                          setActiveTab('pengembalian');
                                        }}
                                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-semibold cursor-pointer"
                                      >
                                        Kembalikan
                                      </button>
                                    </>
                                  )}
                                  <button
                                    onClick={() => {
                                      setEditingPeminjaman(p);
                                      setPeminjamanModalOpen(true);
                                    }}
                                    title="Edit Transaksi Peminjaman"
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeletePeminjaman(p.id)}
                                    title="Hapus Transaksi Peminjaman"
                                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. PENGEMBALIAN & KAS DENDA */}
          {activeTab === 'pengembalian' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <h2 className="text-base font-bold text-slate-900">
                  Formulir Pengembalian Buku & Perhitungan Denda Otomatis
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Pilih transaksi peminjaman aktif. Stok buku otomatis bertambah saat
                  dikembalikan dalam kondisi baik/rusak ringan.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          1. Pilih Transaksi Peminjaman Aktif
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setBarcodeModalMode('sirkulasi');
                            setBarcodeModalOpen(true);
                          }}
                          className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                        >
                          <ScanLine className="w-3.5 h-3.5" />
                          <span>Scan Barcode Buku</span>
                        </button>
                      </div>
                      <select
                        value={selectedReturnTrxId}
                        onChange={(e) => setSelectedReturnTrxId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                      >
                        <option value="">-- Pilih Transaksi Aktif --</option>
                        {peminjamanList
                          .filter((p) => p.status === 'Dipinjam')
                          .map((p) => {
                            const ang = anggotaList.find(
                              (a) => a.id === p.anggotaId
                            );
                            const buk = bukuList.find((b) => b.id === p.bukuId);
                            return (
                              <option key={p.id} value={p.id}>
                                {p.id} — {ang?.nama} ({buk?.judul})
                              </option>
                            );
                          })}
                      </select>
                    </div>

                    {selectedReturnTrx && (
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                        <div className="font-mono font-bold text-slate-900 tabular-nums">
                          No. Transaksi: {selectedReturnTrx.id}
                        </div>
                        <div className="text-slate-600">
                          Peminjam:{' '}
                          <span className="font-semibold text-slate-900">
                            {
                              anggotaList.find(
                                (a) => a.id === selectedReturnTrx.anggotaId
                              )?.nama
                            }
                          </span>
                        </div>
                        <div className="text-slate-600">
                          Judul Buku:{' '}
                          <span className="font-semibold text-slate-900">
                            {
                              bukuList.find(
                                (b) => b.id === selectedReturnTrx.bukuId
                              )?.judul
                            }
                          </span>
                        </div>
                        <div className="text-slate-600 font-mono tabular-nums">
                          Pinjam: {selectedReturnTrx.tglPinjam} · Tempo:{' '}
                          {selectedReturnTrx.tglTempo}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-2 bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-slate-200">
                        <span className="text-xs text-slate-500 block">
                          Keterlambatan Pengembalian
                        </span>
                        <span className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1 block">
                          {returnCalculation.lateDays} Hari
                        </span>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200">
                        <span className="text-xs text-slate-500 block">
                          Total Denda (Rp {settings.fineRate.toLocaleString('id-ID')}
                          /hari)
                        </span>
                        <span className="text-xl font-bold text-rose-600 font-mono tabular-nums mt-1 block">
                          Rp {returnCalculation.fine.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Kondisi Buku Saat Kembali
                        </label>
                        <select
                          value={returnKondisi}
                          onChange={(e) =>
                            setReturnKondisi(
                              e.target.value as
                                | 'Baik'
                                | 'Rusak Ringan'
                                | 'Rusak Berat'
                                | 'Hilang'
                            )
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                        >
                          <option value="Baik">Baik (Stok +1)</option>
                          <option value="Rusak Ringan">
                            Rusak Ringan (Stok +1 & Catat)
                          </option>
                          <option value="Rusak Berat">
                            Rusak Berat (Masuk Inventaris)
                          </option>
                          <option value="Hilang">
                            Hilang (Masuk Inventaris)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Status Pembayaran Denda
                        </label>
                        <select
                          value={returnFinePaid}
                          onChange={(e) =>
                            setReturnFinePaid(
                              e.target.value as
                                | 'Lunas'
                                | 'Belum Lunas'
                                | 'Bebas Denda'
                            )
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                        >
                          <option value="Lunas">Lunas Dibayar</option>
                          <option value="Belum Lunas">
                            Belum Lunas (Tanggungan)
                          </option>
                          <option value="Bebas Denda">
                            Bebas Denda / Kebijakan
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Catatan Pengembalian
                        </label>
                        <input
                          type="text"
                          value={returnCatatan}
                          onChange={(e) => setReturnCatatan(e.target.value)}
                          placeholder="Opsional..."
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleProcessReturn}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Proses Pengembalian & Perbarui Stok Buku</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Riwayat Pengembalian & Kas Denda */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Riwayat Pengembalian & Buku Kas Denda
                    </h3>
                    <p className="text-xs text-slate-500">
                      Daftar buku yang telah dikembalikan beserta status pelunasan denda.
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                      <tr>
                        <th className="py-3 px-4">No. TRX</th>
                        <th className="py-3 px-4">Anggota</th>
                        <th className="py-3 px-4">Judul Buku</th>
                        <th className="py-3 px-4">Tempo / Kembali</th>
                        <th className="py-3 px-4">Kondisi</th>
                        <th className="py-3 px-4 text-right">Denda (Rp)</th>
                        <th className="py-3 px-4">Status Denda</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {peminjamanList
                        .filter((p) => p.status === 'Kembali')
                        .reverse()
                        .map((p) => {
                          const ang = anggotaList.find(
                            (a) => a.id === p.anggotaId
                          );
                          const buk = bukuList.find((b) => b.id === p.bukuId);
                          return (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4 font-mono font-bold text-slate-900 tabular-nums">
                                {p.id}
                              </td>
                              <td className="py-3 px-4 font-medium text-slate-900">
                                {ang?.nama || p.anggotaId}
                              </td>
                              <td className="py-3 px-4 text-slate-700">
                                {buk?.judul || p.bukuId}
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px] tabular-nums">
                                <div>Tempo: {p.tglTempo}</div>
                                <div className="text-emerald-700 font-semibold">
                                  Kembali: {p.tglKembali}
                                </div>
                              </td>
                              <td className="py-3 px-4 font-semibold text-slate-700">
                                {p.kondisiKembali || 'Baik'}
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                                Rp {(p.denda || 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`font-semibold ${
                                    p.statusDenda === 'Belum Lunas'
                                      ? 'text-rose-600'
                                      : 'text-emerald-700'
                                  }`}
                                >
                                  {p.statusDenda || 'Tidak Ada'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  {p.statusDenda === 'Belum Lunas' && (
                                    <button
                                      onClick={() => handleMarkFinePaid(p.id)}
                                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-semibold cursor-pointer"
                                    >
                                      Lunasi
                                    </button>
                                  )}
                                  <button
                                    onClick={() => setPrintReceiptTrx(p)}
                                    title="Cetak Bukti Pengembalian"
                                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-medium cursor-pointer"
                                  >
                                    Bukti
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingPengembalian(p);
                                      setPengembalianEditModalOpen(true);
                                    }}
                                    title="Edit Pengembalian & Denda"
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeletePengembalian(p.id)}
                                    title="Hapus Data Pengembalian"
                                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. KUNJUNGAN PERPUSTAKAAN */}
          {activeTab === 'kunjungan' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Buku Tamu & Daftar Kunjungan Perpustakaan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Catat kehadiran siswa, guru, atau rombongan belajar yang berkunjung ke
                    perpustakaan.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setBarcodeModalMode('presensi');
                      setBarcodeModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs border border-slate-700"
                  >
                    <ScanLine className="w-4 h-4 text-emerald-400" />
                    <span>Kios Presensi Barcode Siswa</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditingKunjungan(null);
                      setKunjunganModalOpen(true);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Catat Kunjungan Baru</span>
                  </button>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchKunjungan}
                    onChange={(e) => setSearchKunjungan(e.target.value)}
                    placeholder="Cari nama pengunjung, kelas, tanggal, atau keperluan..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                      <tr>
                        <th className="py-3.5 px-4">ID</th>
                        <th className="py-3.5 px-4">Tanggal & Waktu</th>
                        <th className="py-3.5 px-4">Nama Pengunjung</th>
                        <th className="py-3.5 px-4">Kategori</th>
                        <th className="py-3.5 px-4">Kelas / Jabatan</th>
                        <th className="py-3.5 px-4">Keperluan Kunjungan</th>
                        <th className="py-3.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredKunjungan.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-8 text-center text-slate-400"
                          >
                            Belum ada data kunjungan perpustakaan.
                          </td>
                        </tr>
                      ) : (
                        filteredKunjungan.map((k) => (
                          <tr key={k.id} className="hover:bg-slate-50">
                            <td className="py-3.5 px-4 font-mono text-slate-500 tabular-nums">
                              {k.id}
                            </td>
                            <td className="py-3.5 px-4 font-mono font-semibold text-slate-800 tabular-nums">
                              {k.tanggal}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-slate-900">
                              {k.nama}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {k.jenis}
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-800">
                              {k.kelas}
                            </td>
                            <td className="py-3.5 px-4 text-slate-700">
                              {k.keperluan}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingKunjungan(k);
                                    setKunjunganModalOpen(true);
                                  }}
                                  title="Edit Catatan Kunjungan"
                                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteKunjungan(k.id)}
                                  title="Hapus Catatan Kunjungan"
                                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 8. INVENTARIS & PENGADAAN */}
          {activeTab === 'inventaris' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Buku Induk Inventaris, Kerusakan, Kehilangan & Pengadaan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pencatatan mutasi jumlah koleksi buku (Pengadaan Baru menambah stok,
                    Rusak Berat/Hilang mengurangi stok).
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingInventaris(null);
                    setInventarisModalOpen(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Catat Mutasi Inventaris</span>
                </button>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchInventaris}
                    onChange={(e) => setSearchInventaris(e.target.value)}
                    placeholder="Cari berdasarkan judul buku atau keterangan..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <select
                  value={filterJenisInventaris}
                  onChange={(e) => setFilterJenisInventaris(e.target.value)}
                  className="w-full md:w-52 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                >
                  <option value="">Semua Status Mutasi</option>
                  <option value="Pengadaan Baru">Pengadaan Baru</option>
                  <option value="Rusak Ringan">Rusak Ringan</option>
                  <option value="Rusak Berat">Rusak Berat</option>
                  <option value="Hilang">Hilang</option>
                  <option value="Perbaikan Selesai">Perbaikan Selesai</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                      <tr>
                        <th className="py-3.5 px-4">No. INV</th>
                        <th className="py-3.5 px-4">Tanggal</th>
                        <th className="py-3.5 px-4">Judul Buku</th>
                        <th className="py-3.5 px-4">Jenis Mutasi</th>
                        <th className="py-3.5 px-4 text-right">Jumlah Eks</th>
                        <th className="py-3.5 px-4">Sumber Dana</th>
                        <th className="py-3.5 px-4">Keterangan</th>
                        <th className="py-3.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredInventaris.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="py-8 text-center text-slate-400"
                          >
                            Tidak ada catatan inventaris.
                          </td>
                        </tr>
                      ) : (
                        filteredInventaris.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-50">
                            <td className="py-3.5 px-4 font-mono font-semibold text-slate-700 tabular-nums">
                              {inv.id}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                              {inv.tanggal}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-slate-900">
                              {inv.judul}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`font-semibold ${
                                  inv.jenis === 'Pengadaan Baru' ||
                                  inv.jenis === 'Perbaikan Selesai'
                                    ? 'text-emerald-700'
                                    : inv.jenis === 'Rusak Ringan'
                                      ? 'text-amber-700'
                                      : 'text-rose-600'
                                }`}
                              >
                                {inv.jenis}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                              {inv.jumlah}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {inv.sumberDana || '-'}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {inv.ket}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingInventaris(inv);
                                    setInventarisModalOpen(true);
                                  }}
                                  title="Edit Catatan Inventaris"
                                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteInventaris(inv.id)}
                                  title="Hapus Catatan Inventaris"
                                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 9. LAPORAN & CETAK DOKUMEN RESMI */}
          {activeTab === 'laporan' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 no-print space-y-5">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Pusat Laporan Akreditasi Perpustakaan & Ekspor Data
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pilih jenis laporan resmi untuk dicetak dengan Kop Surat Sekolah atau
                    diunduh ke dalam format Microsoft Excel (CSV).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'buku',
                        label: '1. Laporan Katalog & Koleksi Buku (DDC)',
                      },
                      {
                        id: 'peminjaman',
                        label: '2. Laporan Sirkulasi Peminjaman',
                      },
                      {
                        id: 'denda',
                        label: '3. Laporan Keterlambatan & Kas Denda',
                      },
                      {
                        id: 'anggota',
                        label: '4. Laporan Data Anggota Perpustakaan',
                      },
                      {
                        id: 'kunjungan',
                        label: '5. Laporan Buku Tamu / Kunjungan',
                      },
                      {
                        id: 'inventaris',
                        label: '6. Laporan Inventaris & Pengadaan',
                      },
                    ] as const
                  ).map((rep) => (
                    <button
                      key={rep.id}
                      onClick={() => setReportType(rep.id)}
                      className={`p-3.5 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                        reportType === rep.id
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {rep.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak Laporan Resmi / Simpan PDF</span>
                  </button>
                  <button
                    onClick={handleExportCSV}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Ekspor ke Excel (CSV)</span>
                  </button>
                </div>
              </div>

              {/* OFFICIAL PRINTABLE REPORT SHEET */}
              <div
                id="print-area"
                className="bg-white p-8 rounded-xl border border-slate-200 space-y-6"
              >
                {/* Kop Surat Resmi */}
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-5 gap-4">
                  <div className="w-20 h-20 flex items-center justify-center shrink-0">
                    {settings.logoUrl ? (
                      <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain bg-transparent" />
                    ) : (
                      <div className="w-16 h-16 rounded-full border-2 border-slate-400 flex items-center justify-center text-[10px] font-bold text-slate-400">LOGO</div>
                    )}
                  </div>
                  <div className="text-center flex-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      PEMERINTAH {settings.schoolSub}
                    </div>
                    <div className="text-xs font-semibold uppercase text-slate-700">
                      DINAS PENDIDIKAN
                    </div>
                    <div className="text-xl font-extrabold uppercase text-slate-900 mt-0.5">
                      PERPUSTAKAAN {settings.schoolName}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {settings.schoolAddress} · NPSN: {settings.npsn} · NPP:{' '}
                      {settings.npp}
                    </div>
                  </div>
                  <div className="w-20 h-20 opacity-0 shrink-0 hidden sm:block" />
                </div>

                <div className="text-center">
                  <h3 className="text-sm font-bold uppercase underline text-slate-900">
                    {reportType === 'buku' &&
                      'LAPORAN BUKU INDUK KATALOG PERPUSTAKAAN (STANDAR DDC)'}
                    {reportType === 'peminjaman' &&
                      'LAPORAN SIRKULASI PEMINJAMAN & PENGEMBALIAN BUKU'}
                    {reportType === 'denda' &&
                      'LAPORAN KETERLAMBATAN & REKAPITULASI KAS DENDA'}
                    {reportType === 'anggota' &&
                      'LAPORAN DATA ANGGOTA PERPUSTAKAAN SEKOLAH'}
                    {reportType === 'kunjungan' &&
                      'LAPORAN BUKU TAMU & KUNJUNGAN PERPUSTAKAAN'}
                    {reportType === 'inventaris' &&
                      'LAPORAN INVENTARIS KOLEKSI RUSAK, HILANG & PENGADAAN'}
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono mt-1 tabular-nums">
                    Tanggal Cetak: {todayStr}
                  </div>
                </div>

                {/* Dynamic Report Table */}
                <div className="overflow-x-auto">
                  {reportType === 'buku' && (
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <tr>
                          <th className="p-2.5 border-r border-slate-300">Kode</th>
                          <th className="p-2.5 border-r border-slate-300">
                            No. Panggil
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Judul Buku
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Penulis & Penerbit
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Sumber
                          </th>
                          <th className="p-2.5 border-r border-slate-300 text-right">
                            Total Eks
                          </th>
                          <th className="p-2.5 text-right">Stok</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {bukuList.map((b) => (
                          <tr key={b.id}>
                            <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                              {b.id}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                              {getCallNumber(b).full}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 font-semibold">
                              {b.judul}
                            </td>
                            <td className="p-2.5 border-r border-slate-300">
                              {b.penulis} ({b.penerbit}, {b.tahun})
                            </td>
                            <td className="p-2.5 border-r border-slate-300">
                              {b.sumber}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 text-right font-mono tabular-nums">
                              {b.totalEksemplar}
                            </td>
                            <td className="p-2.5 text-right font-mono font-bold tabular-nums">
                              {b.stok}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'peminjaman' && (
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <tr>
                          <th className="p-2.5 border-r border-slate-300">
                            No. TRX
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Nama Anggota
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Judul Buku
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Tgl Pinjam
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Batas Tempo
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Tgl Kembali
                          </th>
                          <th className="p-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {peminjamanList.map((p) => {
                          const ang = anggotaList.find(
                            (a) => a.id === p.anggotaId
                          );
                          const buk = bukuList.find((b) => b.id === p.bukuId);
                          return (
                            <tr key={p.id}>
                              <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                                {p.id}
                              </td>
                              <td className="p-2.5 border-r border-slate-300 font-semibold">
                                {ang?.nama || p.anggotaId}
                              </td>
                              <td className="p-2.5 border-r border-slate-300">
                                {buk?.judul || p.bukuId}
                              </td>
                              <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                                {p.tglPinjam}
                              </td>
                              <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                                {p.tglTempo}
                              </td>
                              <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                                {p.tglKembali || '-'}
                              </td>
                              <td className="p-2.5 font-semibold">{p.status}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'denda' && (
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <tr>
                          <th className="p-2.5 border-r border-slate-300">
                            No. TRX
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Nama Anggota
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Judul Buku
                          </th>
                          <th className="p-2.5 border-r border-slate-300 text-right">
                            Keterlambatan
                          </th>
                          <th className="p-2.5 border-r border-slate-300 text-right">
                            Nominal Denda
                          </th>
                          <th className="p-2.5">Status Denda</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {peminjamanList
                          .filter(
                            (p) => (p.denda && p.denda > 0) || isLoanOverdue(p)
                          )
                          .map((p) => {
                            const ang = anggotaList.find(
                              (a) => a.id === p.anggotaId
                            );
                            const buk = bukuList.find((b) => b.id === p.bukuId);
                            const late =
                              p.status === 'Dipinjam'
                                ? calculateLateDays(p.tglTempo)
                                : p.hariTerlambat || 0;
                            const fineAmt =
                              p.status === 'Dipinjam'
                                ? late * settings.fineRate
                                : p.denda || 0;
                            return (
                              <tr key={p.id}>
                                <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                                  {p.id}
                                </td>
                                <td className="p-2.5 border-r border-slate-300 font-semibold">
                                  {ang?.nama || p.anggotaId}
                                </td>
                                <td className="p-2.5 border-r border-slate-300">
                                  {buk?.judul || p.bukuId}
                                </td>
                                <td className="p-2.5 border-r border-slate-300 text-right font-mono tabular-nums">
                                  {late} Hari
                                </td>
                                <td className="p-2.5 border-r border-slate-300 text-right font-mono font-bold tabular-nums">
                                  Rp {fineAmt.toLocaleString('id-ID')}
                                </td>
                                <td className="p-2.5 font-semibold">
                                  {p.status === 'Dipinjam'
                                    ? 'Belum Dikembalikan'
                                    : p.statusDenda}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'anggota' && (
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <tr>
                          <th className="p-2.5 border-r border-slate-300">
                            No. Anggota
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            NISN / NIP
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Nama Lengkap
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Jenis
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Kelas / Jabatan
                          </th>
                          <th className="p-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {anggotaList.map((a) => (
                          <tr key={a.id}>
                            <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                              {a.id}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                              {a.nisnNip}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 font-semibold">
                              {a.nama}
                            </td>
                            <td className="p-2.5 border-r border-slate-300">
                              {a.jenis}
                            </td>
                            <td className="p-2.5 border-r border-slate-300">
                              {a.kelas}
                            </td>
                            <td className="p-2.5 font-semibold">{a.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'kunjungan' && (
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <tr>
                          <th className="p-2.5 border-r border-slate-300">
                            Tanggal & Waktu
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Nama Pengunjung
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Kategori
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Kelas / Jabatan
                          </th>
                          <th className="p-2.5">Keperluan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {kunjunganList.map((k) => (
                          <tr key={k.id}>
                            <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                              {k.tanggal}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 font-semibold">
                              {k.nama}
                            </td>
                            <td className="p-2.5 border-r border-slate-300">
                              {k.jenis}
                            </td>
                            <td className="p-2.5 border-r border-slate-300">
                              {k.kelas}
                            </td>
                            <td className="p-2.5">{k.keperluan}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'inventaris' && (
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <tr>
                          <th className="p-2.5 border-r border-slate-300">
                            No. INV
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Tanggal
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Judul Buku
                          </th>
                          <th className="p-2.5 border-r border-slate-300">
                            Jenis Status
                          </th>
                          <th className="p-2.5 border-r border-slate-300 text-right">
                            Jumlah
                          </th>
                          <th className="p-2.5">Keterangan & Sumber</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {inventarisList.map((inv) => (
                          <tr key={inv.id}>
                            <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                              {inv.id}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 font-mono tabular-nums">
                              {inv.tanggal}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 font-semibold">
                              {inv.judul}
                            </td>
                            <td className="p-2.5 border-r border-slate-300">
                              {inv.jenis}
                            </td>
                            <td className="p-2.5 border-r border-slate-300 text-right font-mono font-bold tabular-nums">
                              {inv.jumlah}
                            </td>
                            <td className="p-2.5">
                              {inv.ket} ({inv.sumberDana})
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Official Signature Block (Kepala Sekolah & Kepala Perpustakaan) */}
                <div className="pt-8 grid grid-cols-2 gap-8 text-xs text-slate-800">
                  <div>
                    <div>Mengetahui,</div>
                    <div className="font-bold">
                      Kepala {settings.schoolName}
                    </div>
                    <div className="h-16" />
                    <div className="font-bold underline">
                      {settings.kepalaSekolah}
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 tabular-nums">
                      NIP. {settings.nipKepalaSekolah}
                    </div>
                  </div>
                  <div className="text-right">
                    <div>
                      Jakarta,{' '}
                      {new Date().toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </div>
                    <div className="font-bold">Kepala Perpustakaan</div>
                    <div className="h-16" />
                    <div className="font-bold underline">
                      {settings.kepalaPerpus}
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 tabular-nums">
                      NIP. {settings.nipKepalaPerpus}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 10. PENGATURAN & BACKUP */}
          {activeTab === 'pengaturan' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200">
                <h2 className="text-base font-bold text-slate-900 mb-1">
                  Pengaturan Identitas Sekolah, Pejabat & Aturan Sirkulasi
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Data ini digunakan pada Kop Surat Laporan, Kartu Anggota, dan Perhitungan
                  Denda Otomatis.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    showNotification(
                      'Pengaturan Disimpan',
                      'Identitas sekolah dan parameter aturan perpustakaan berhasil diperbarui.'
                    );
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    <label className="block font-semibold text-slate-700">Logo Sekolah / Instansi (Kop Surat & Kartu)</label>
                    <div className="flex items-center gap-4">
                      {settings.logoUrl ? (
                        <img src={settings.logoUrl} alt="Logo Sekolah" className="w-16 h-16 object-contain rounded-xl border bg-white p-1" />
                      ) : (
                        <div className="w-16 h-16 rounded-xl border bg-slate-200 flex items-center justify-center text-xs text-slate-500 font-semibold">No Logo</div>
                      )}
                      <div className="flex-1 space-y-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (uploadEvent) => {
                                const base64 = uploadEvent.target?.result as string;
                                setSettings({ ...settings, logoUrl: base64 });
                                showNotification('Logo Diperbarui', 'Logo sekolah berhasil diunggah.');
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={settings.logoUrl || ''}
                          onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                          placeholder="Atau masukkan URL gambar logo..."
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nama Sekolah / Instansi
                      </label>
                      <input
                        type="text"
                        value={settings.schoolName}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            schoolName: e.target.value,
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Wilayah / Kota Administrasi
                      </label>
                      <input
                        type="text"
                        value={settings.schoolSub}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            schoolSub: e.target.value,
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        NPSN Sekolah
                      </label>
                      <input
                        type="text"
                        value={settings.npsn}
                        onChange={(e) =>
                          setSettings({ ...settings, npsn: e.target.value })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nomor Pokok Perpustakaan (NPP Perpusnas)
                      </label>
                      <input
                        type="text"
                        value={settings.npp}
                        onChange={(e) =>
                          setSettings({ ...settings, npp: e.target.value })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Alamat Lengkap Sekolah
                    </label>
                    <input
                      type="text"
                      value={settings.schoolAddress}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          schoolAddress: e.target.value,
                        })
                      }
                      required
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nama Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        value={settings.kepalaSekolah}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            kepalaSekolah: e.target.value,
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        NIP Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        value={settings.nipKepalaSekolah}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            nipKepalaSekolah: e.target.value,
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nama Kepala Perpustakaan
                      </label>
                      <input
                        type="text"
                        value={settings.kepalaPerpus}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            kepalaPerpus: e.target.value,
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        NIP Kepala Perpustakaan
                      </label>
                      <input
                        type="text"
                        value={settings.nipKepalaPerpus}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            nipKepalaPerpus: e.target.value,
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Petugas Layanan Aktif
                      </label>
                      <input
                        type="text"
                        value={settings.petugasName}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            petugasName: e.target.value,
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Denda / Hari (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={settings.fineRate}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            fineRate: Number(e.target.value),
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Lama Pinjam (Hari)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={settings.maxLoanDays}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            maxLoanDays: Number(e.target.value),
                          })
                        }
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      Simpan Pengaturan Sekolah
                    </button>
                  </div>
                </form>
              </div>

              {/* Backup & Restore Card */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Pemeliharaan & Cadangan Basis Data (Backup / Restore)
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Unduh salinan lengkap basis data perpustakaan dalam format JSON untuk
                    menyimpan cadangan berkala atau memindahkan data antar perangkat komputer
                    sekolah.
                  </p>

                  <div className="space-y-2.5 pt-2">
                    <button
                      onClick={handleBackupJSON}
                      className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Unduh Backup Data (.JSON)</span>
                    </button>

                    <label className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Pulihkan / Restore dari File (.JSON)</span>
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleRestoreJSON}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <div className="text-[11px] text-slate-500">
                    Ingin mengembalikan data ke contoh awal SDN Duri Pulo 04?
                  </div>
                  <button
                    onClick={handleResetDefault}
                    className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset ke Data Contoh Default</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL FORM BUKU */}
      {bukuModalOpen && editingBuku && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Formulir Data Katalog Buku (Standar DDC)
              </h3>
              <button
                onClick={() => setBukuModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveBuku} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kode Buku
                  </label>
                  <input
                    type="text"
                    value={editingBuku.id}
                    onChange={(e) =>
                      setEditingBuku({ ...editingBuku, id: e.target.value })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kode DDC
                  </label>
                  <input
                    type="text"
                    list="ddc-options"
                    value={editingBuku.ddc}
                    onChange={(e) =>
                      setEditingBuku({ ...editingBuku, ddc: e.target.value })
                    }
                    required
                    placeholder="Contoh: 510"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                  <datalist id="ddc-options">
                    {DDC_CLASSES.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.label}
                      </option>
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ISBN
                  </label>
                  <input
                    type="text"
                    value={editingBuku.isbn}
                    onChange={(e) =>
                      setEditingBuku({ ...editingBuku, isbn: e.target.value })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Judul Lengkap Buku
                </label>
                <input
                  type="text"
                  value={editingBuku.judul}
                  onChange={(e) =>
                    setEditingBuku({ ...editingBuku, judul: e.target.value })
                  }
                  required
                  placeholder="Ketik judul buku lengkap..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium"
                />
              </div>

              {/* DDC SMART HELPER: Rekomendasi Klasifikasi Otomatis Berdasarkan Judul & Kategori */}
              <DdcSmartHelper
                judul={editingBuku.judul}
                kategori={editingBuku.kategori}
                currentDdc={editingBuku.ddc}
                onSelectDdc={(code, suggestedRak) => {
                  setEditingBuku((prev) => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      ddc: code,
                      rak:
                        !prev.rak || prev.rak === 'Rak 1A' || prev.rak === 'Rak Umum'
                          ? suggestedRak || prev.rak
                          : prev.rak,
                    };
                  });
                }}
                onOpenDdcExplorer={() => setDdcExplorerOpen(true)}
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Penulis / Pengarang
                  </label>
                  <input
                    type="text"
                    value={editingBuku.penulis}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        penulis: e.target.value,
                      })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Penerbit
                  </label>
                  <input
                    type="text"
                    value={editingBuku.penerbit}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        penerbit: e.target.value,
                      })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tahun Terbit
                  </label>
                  <input
                    type="number"
                    value={editingBuku.tahun}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        tahun: Number(e.target.value),
                      })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kategori Koleksi
                  </label>
                  <select
                    value={editingBuku.kategori}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        kategori: e.target.value as KategoriBuku,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Pelajaran">Pelajaran</option>
                    <option value="Fiksi / Cerita">Fiksi / Cerita</option>
                    <option value="Ensiklopedia / Referensi">
                      Ensiklopedia / Referensi
                    </option>
                    <option value="Sains & Teknologi">Sains & Teknologi</option>
                    <option value="Sejarah & Budaya">Sejarah & Budaya</option>
                    <option value="Agama">Agama</option>
                    <option value="Umum">Umum</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Sumber Perolehan
                  </label>
                  <select
                    value={editingBuku.sumber}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        sumber: e.target.value as SumberBuku,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Dana BOS">Dana BOS</option>
                    <option value="Hibah Dinas">Hibah Dinas</option>
                    <option value="Sumbangan Komite/Siswa">
                      Sumbangan Komite/Siswa
                    </option>
                    <option value="Pembelian Mandiri">Pembelian Mandiri</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Lokasi Rak
                  </label>
                  <input
                    type="text"
                    value={editingBuku.rak}
                    onChange={(e) =>
                      setEditingBuku({ ...editingBuku, rak: e.target.value })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Total Eks
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingBuku.totalEksemplar}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        totalEksemplar: Number(e.target.value),
                      })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Stok Rak
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingBuku.stok}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        stok: Number(e.target.value),
                      })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kondisi
                  </label>
                  <select
                    value={editingBuku.kondisi}
                    onChange={(e) =>
                      setEditingBuku({
                        ...editingBuku,
                        kondisi: e.target.value as KondisiBuku,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Baik">Baik</option>
                    <option value="Rusak Ringan">Rusak Ringan</option>
                    <option value="Rusak Berat">Rusak Berat</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Ringkasan / Sinopsis Singkat (Ditampilkan di OPAC)
                </label>
                <textarea
                  rows={2}
                  value={editingBuku.sinopsis || ''}
                  onChange={(e) =>
                    setEditingBuku({
                      ...editingBuku,
                      sinopsis: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBukuModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Simpan Data Buku
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORM ANGGOTA */}
      {anggotaModalOpen && editingAnggota && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Formulir Data Anggota Perpustakaan
              </h3>
              <button
                onClick={() => setAnggotaModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveAnggota} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    No. Anggota
                  </label>
                  <input
                    type="text"
                    value={editingAnggota.id}
                    onChange={(e) =>
                      setEditingAnggota({
                        ...editingAnggota,
                        id: e.target.value,
                      })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    NISN / NIP
                  </label>
                  <input
                    type="text"
                    value={editingAnggota.nisnNip}
                    onChange={(e) =>
                      setEditingAnggota({
                        ...editingAnggota,
                        nisnNip: e.target.value,
                      })
                    }
                    required
                    placeholder="Nomor Induk..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={editingAnggota.nama}
                  onChange={(e) =>
                    setEditingAnggota({
                      ...editingAnggota,
                      nama: e.target.value,
                    })
                  }
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jenis Anggota
                  </label>
                  <select
                    value={editingAnggota.jenis}
                    onChange={(e) =>
                      setEditingAnggota({
                        ...editingAnggota,
                        jenis: e.target.value as 'Siswa' | 'Guru' | 'Staf',
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Siswa">Siswa</option>
                    <option value="Guru">Guru</option>
                    <option value="Staf">Staf</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={editingAnggota.jenisKelamin}
                    onChange={(e) =>
                      setEditingAnggota({
                        ...editingAnggota,
                        jenisKelamin: e.target.value as 'L' | 'P',
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={editingAnggota.status}
                    onChange={(e) =>
                      setEditingAnggota({
                        ...editingAnggota,
                        status: e.target.value as 'Aktif' | 'Non-Aktif',
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Non-Aktif">Non-Aktif</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kelas / Jabatan
                  </label>
                  <input
                    type="text"
                    value={editingAnggota.kelas}
                    onChange={(e) =>
                      setEditingAnggota({
                        ...editingAnggota,
                        kelas: e.target.value,
                      })
                    }
                    required
                    placeholder="Contoh: Kelas 6A"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    No. Telepon / Orang Tua
                  </label>
                  <input
                    type="text"
                    value={editingAnggota.telepon}
                    onChange={(e) =>
                      setEditingAnggota({
                        ...editingAnggota,
                        telepon: e.target.value,
                      })
                    }
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAnggotaModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Simpan Anggota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORM PEMINJAMAN (TAMBAH / EDIT) */}
      {peminjamanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editingPeminjaman
                  ? `Edit Transaksi Peminjaman [${editingPeminjaman.id}]`
                  : 'Transaksi Peminjaman Buku Baru'}
              </h3>
              <button
                onClick={() => {
                  setPeminjamanModalOpen(false);
                  setEditingPeminjaman(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={
                editingPeminjaman
                  ? handleSaveEditPeminjaman
                  : handleCreatePeminjaman
              }
              className="space-y-3.5 text-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">
                    Pilih Anggota Aktif
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setBarcodeModalMode('universal');
                      setBarcodeModalOpen(true);
                    }}
                    className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                  >
                    <ScanLine className="w-3.5 h-3.5" />
                    <span>Scan Kartu Anggota</span>
                  </button>
                </div>
                <select
                  name="anggotaId"
                  value={
                    modalSelectedAnggotaId ||
                    (editingPeminjaman ? editingPeminjaman.anggotaId : '')
                  }
                  onChange={(e) => setModalSelectedAnggotaId(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="">-- Pilih Anggota Peminjam --</option>
                  {anggotaList.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} — {a.nama} ({a.kelas}){' '}
                      {a.status === 'Non-Aktif' ? '[Non-Aktif]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">
                    Pilih Koleksi Buku
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setBarcodeModalMode('opac');
                      setBarcodeModalOpen(true);
                    }}
                    className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                  >
                    <ScanLine className="w-3.5 h-3.5" />
                    <span>Scan Barcode Buku</span>
                  </button>
                </div>
                <select
                  name="bukuId"
                  value={
                    modalSelectedBukuId ||
                    (editingPeminjaman
                      ? editingPeminjaman.bukuId
                      : preselectedBukuId)
                  }
                  onChange={(e) => setModalSelectedBukuId(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="">-- Pilih Buku --</option>
                  {bukuList
                    .filter((b) =>
                      editingPeminjaman
                        ? true
                        : (b.stok > 0 && b.kondisi !== 'Rusak Berat') ||
                          b.id === preselectedBukuId ||
                          b.id === modalSelectedBukuId
                    )
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        [{b.id}] {b.judul} — Rak {b.rak} (Stok: {b.stok})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tanggal Pinjam
                  </label>
                  <input
                    type="date"
                    name="tglPinjam"
                    defaultValue={
                      editingPeminjaman
                        ? editingPeminjaman.tglPinjam
                        : todayStr
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Batas Pengembalian
                  </label>
                  <input
                    type="date"
                    name="tglTempo"
                    defaultValue={
                      editingPeminjaman
                        ? editingPeminjaman.tglTempo
                        : (() => {
                            const d = new Date();
                            d.setDate(d.getDate() + settings.maxLoanDays);
                            return d.toISOString().split('T')[0];
                          })()
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              {editingPeminjaman && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Status Transaksi
                    </label>
                    <select
                      name="status"
                      defaultValue={editingPeminjaman.status}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    >
                      <option value="Dipinjam">Dipinjam (Aktif)</option>
                      <option value="Kembali">Kembali (Selesai)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Nama Petugas
                    </label>
                    <input
                      type="text"
                      name="petugas"
                      defaultValue={
                        editingPeminjaman.petugas || settings.petugasName
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Peminjaman (Opsional)
                </label>
                <input
                  type="text"
                  name="catatan"
                  defaultValue={editingPeminjaman?.catatan || ''}
                  placeholder="Contoh: Tugas literasi kelas / Bacaan rumah"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPeminjamanModalOpen(false);
                    setEditingPeminjaman(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  {editingPeminjaman
                    ? 'Simpan Perubahan Transaksi'
                    : 'Simpan & Kurangi Stok'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT PENGEMBALIAN & KAS DENDA */}
      {pengembalianEditModalOpen && editingPengembalian && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Edit Data Pengembalian & Denda [{editingPengembalian.id}]
                </h3>
                <p className="text-[11px] text-slate-500">
                  {bukuList.find((b) => b.id === editingPengembalian.bukuId)
                    ?.judul || editingPengembalian.bukuId}{' '}
                  ·{' '}
                  {anggotaList.find(
                    (a) => a.id === editingPengembalian.anggotaId
                  )?.nama || editingPengembalian.anggotaId}
                </p>
              </div>
              <button
                onClick={() => {
                  setPengembalianEditModalOpen(false);
                  setEditingPengembalian(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={handleSaveEditPengembalian}
              className="space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tanggal Kembali
                  </label>
                  <input
                    type="date"
                    name="tglKembali"
                    defaultValue={editingPengembalian.tglKembali || todayStr}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kondisi Buku Saat Kembali
                  </label>
                  <select
                    name="kondisiKembali"
                    defaultValue={editingPengembalian.kondisiKembali || 'Baik'}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Baik">Baik (Utuh & Bersih)</option>
                    <option value="Rusak Ringan">
                      Rusak Ringan (Robek sedikit)
                    </option>
                    <option value="Rusak Berat">
                      Rusak Berat (Hilang lembar)
                    </option>
                    <option value="Hilang">Hilang</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nominal Denda (Rp)
                  </label>
                  <input
                    type="number"
                    name="denda"
                    min={0}
                    step={500}
                    defaultValue={editingPengembalian.denda || 0}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Status Kas Denda
                  </label>
                  <select
                    name="statusDenda"
                    defaultValue={
                      editingPengembalian.statusDenda || 'Tidak Ada'
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Tidak Ada">Tidak Ada Denda</option>
                    <option value="Lunas">Lunas</option>
                    <option value="Belum Lunas">Belum Lunas (Tunggakan)</option>
                    <option value="Bebas Denda">Bebas Denda (Dispensasi)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan / Keterangan
                </label>
                <input
                  type="text"
                  name="catatan"
                  defaultValue={editingPengembalian.catatan || ''}
                  placeholder="Contoh: Keterlambatan karena sakit / Denda telah dilunasi di meja piket"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPengembalianEditModalOpen(false);
                    setEditingPengembalian(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORM KUNJUNGAN (TAMBAH / EDIT) */}
      {kunjunganModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editingKunjungan
                  ? `Edit Catatan Kunjungan [${editingKunjungan.id}]`
                  : 'Catat Kehadiran Buku Tamu Perpustakaan'}
              </h3>
              <button
                onClick={() => {
                  setKunjunganModalOpen(false);
                  setEditingKunjungan(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={handleSaveKunjungan}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pilih dari Anggota Terdaftar (Otomatis Isi Nama & Kelas)
                </label>
                <select
                  name="anggotaId"
                  defaultValue={editingKunjungan?.anggotaId || ''}
                  onChange={(e) => {
                    const found = anggotaList.find(
                      (a) => a.id === e.target.value
                    );
                    if (found && e.target.form) {
                      (
                        e.target.form.elements.namedItem(
                          'nama'
                        ) as HTMLInputElement
                      ).value = found.nama;
                      (
                        e.target.form.elements.namedItem(
                          'kelas'
                        ) as HTMLInputElement
                      ).value = found.kelas;
                      (
                        e.target.form.elements.namedItem(
                          'jenis'
                        ) as HTMLSelectElement
                      ).value = found.jenis === 'Guru' ? 'Guru' : 'Siswa';
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="">-- Pilih Anggota atau Ketik Manual --</option>
                  {anggotaList
                    .filter((a) => a.status === 'Aktif')
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} — {a.nama} ({a.kelas})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama Pengunjung
                  </label>
                  <input
                    type="text"
                    name="nama"
                    defaultValue={editingKunjungan?.nama || ''}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kategori
                  </label>
                  <select
                    name="jenis"
                    defaultValue={editingKunjungan?.jenis || 'Siswa'}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Siswa">Siswa</option>
                    <option value="Guru">Guru</option>
                    <option value="Tamu">Tamu</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Kelas / Jabatan / Instansi
                </label>
                <input
                  type="text"
                  name="kelas"
                  defaultValue={editingKunjungan?.kelas || ''}
                  required
                  placeholder="Contoh: Kelas 5B"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Keperluan Kunjungan
                </label>
                <select
                  name="keperluan"
                  defaultValue={
                    editingKunjungan?.keperluan ||
                    'Membaca Buku Paket / Referensi'
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Membaca Buku Paket / Referensi">
                    Membaca Buku Paket / Referensi
                  </option>
                  <option value="Meminjam / Mengembalikan Buku">
                    Meminjam / Mengembalikan Buku
                  </option>
                  <option value="Mengerjakan Tugas / Belajar Mandiri">
                    Mengerjakan Tugas / Belajar Mandiri
                  </option>
                  <option value="Kegiatan Literasi Kelas">
                    Kegiatan Literasi Kelas
                  </option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setKunjunganModalOpen(false);
                    setEditingKunjungan(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  {editingKunjungan
                    ? 'Perbarui Kunjungan'
                    : 'Simpan Kunjungan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORM INVENTARIS (TAMBAH / EDIT) */}
      {inventarisModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editingInventaris
                  ? `Edit Mutasi Inventaris [${editingInventaris.id}]`
                  : 'Catat Mutasi Inventaris & Pengadaan Buku'}
              </h3>
              <button
                onClick={() => {
                  setInventarisModalOpen(false);
                  setEditingInventaris(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={handleSaveInventaris}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pilih Buku
                </label>
                <select
                  name="bukuId"
                  defaultValue={
                    editingInventaris
                      ? editingInventaris.bukuId
                      : bukuList[0]?.id || ''
                  }
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {bukuList.map((b) => (
                    <option key={b.id} value={b.id}>
                      [{b.id}] {b.judul} (Stok: {b.stok})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jenis Status Mutasi
                  </label>
                  <select
                    name="jenis"
                    defaultValue={
                      editingInventaris
                        ? editingInventaris.jenis
                        : 'Pengadaan Baru'
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Pengadaan Baru">
                      Pengadaan Baru (+Stok)
                    </option>
                    <option value="Rusak Ringan">Rusak Ringan</option>
                    <option value="Rusak Berat">Rusak Berat (-Stok)</option>
                    <option value="Hilang">Hilang (-Stok)</option>
                    <option value="Perbaikan Selesai">
                      Perbaikan Selesai (+Stok)
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jumlah Eksemplar
                  </label>
                  <input
                    type="number"
                    name="jumlah"
                    min={1}
                    defaultValue={editingInventaris ? editingInventaris.jumlah : 1}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Sumber Dana / Asal Perolehan
                </label>
                <input
                  type="text"
                  name="sumberDana"
                  defaultValue={editingInventaris?.sumberDana || ''}
                  placeholder="Contoh: Dana BOS Reguler / Hibah Dinas Pendidikan"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Keterangan Detail
                </label>
                <input
                  type="text"
                  name="ket"
                  defaultValue={editingInventaris?.ket || ''}
                  required
                  placeholder="Contoh: Penambahan buku kurikulum merdeka / Sampul lepas"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setInventarisModalOpen(false);
                    setEditingInventaris(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  {editingInventaris
                    ? 'Perbarui Inventaris'
                    : 'Simpan Inventaris'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT MODALS */}
      {printLabelBooks && (
        <PrintLabelModal
          books={printLabelBooks}
          settings={settings}
          onClose={() => setPrintLabelBooks(null)}
        />
      )}

      {printCardMembers && (
        <PrintMemberCardModal
          members={printCardMembers}
          settings={settings}
          onClose={() => setPrintCardMembers(null)}
        />
      )}

      {printReceiptTrx && (
        <PrintReceiptModal
          transaction={printReceiptTrx}
          anggota={anggotaList.find((a) => a.id === printReceiptTrx.anggotaId)}
          buku={bukuList.find((b) => b.id === printReceiptTrx.bukuId)}
          settings={settings}
          onClose={() => setPrintReceiptTrx(null)}
        />
      )}

      {/* DDC EXPLORER & AUTO-POPULATE MODAL */}
      <DdcExplorerModal
        isOpen={ddcExplorerOpen}
        onClose={() => setDdcExplorerOpen(false)}
        activeBuku={editingBuku}
        bukuCatalog={bukuList}
        onApplyClassification={(populatedData) => {
          setEditingBuku((prev) => {
            if (!prev) return (populatedData as Buku);
            return {
              ...prev,
              ...populatedData,
            };
          });
          showNotification(
            'Klasifikasi DDC Diterapkan',
            'Nomor DDC, kategori, lokasi rak, sinopsis, dan judul telah disesuaikan secara otomatis.'
          );
        }}
      />

      {/* BARCODE SCANNER MODAL (CAMERA & HARDWARE SCANNER) */}
      <BarcodeScannerModal
        isOpen={barcodeModalOpen}
        onClose={() => setBarcodeModalOpen(false)}
        defaultMode={barcodeModalMode}
        anggotaList={anggotaList}
        bukuList={bukuList}
        peminjamanList={peminjamanList}
        settings={settings}
        onFastLoan={handleFastLoan}
        onFastReturn={handleFastReturn}
        onRecordAttendance={handleRecordAttendanceFromScan}
        onScanResult={(_code, type, item) => {
          if (type === 'anggota' && item && 'nisnNip' in item) {
            setModalSelectedAnggotaId(item.id);
          } else if (type === 'buku' && item && 'judul' in item) {
            setModalSelectedBukuId(item.id);
            setPreselectedBukuId(item.id);
            setSearchOpac(item.judul);
          }
        }}
      />

      {/* CUSTOM NOTIFICATION / CONFIRM DIALOG */}
      {dialog.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
            <div className="mx-auto w-11 h-11 rounded-full flex items-center justify-center bg-slate-100">
              {dialog.type === 'success' && (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              )}
              {dialog.type === 'error' && (
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              )}
              {dialog.type === 'confirm' && (
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              )}
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                {dialog.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {dialog.message}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              {dialog.type === 'confirm' && (
                <button
                  onClick={() => setDialog({ ...dialog, open: false })}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
              )}
              <button
                onClick={() => {
                  const fn = dialog.onConfirm;
                  setDialog({ ...dialog, open: false });
                  if (fn) fn();
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {dialog.type === 'confirm' ? 'Ya, Lanjutkan' : 'Mengerti'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
