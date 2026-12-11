import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import {
  AlertCircle,
  BookOpen,
  Camera,
  CheckCircle2,
  HandHeart,
  Keyboard,
  RotateCcw,
  ScanLine,
  Search,
  Sparkles,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Anggota, Buku, Peminjaman, SchoolSettings } from '../types/library';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'universal' | 'sirkulasi' | 'presensi' | 'opac';
  anggotaList: Anggota[];
  bukuList: Buku[];
  peminjamanList: Peminjaman[];
  settings: SchoolSettings;
  onScanResult?: (code: string, type: 'anggota' | 'buku' | 'unknown', data?: Anggota | Buku) => void;
  onFastLoan?: (anggotaId: string, bukuId: string) => void;
  onFastReturn?: (trxId: string) => void;
  onRecordAttendance?: (anggota: Anggota) => void;
}

// Synthesize pleasant scanner beep sound via Web Audio API
export const playScannerBeep = (type: 'success' | 'alert' = 'success') => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    if (type === 'success') {
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else {
      osc.frequency.setValueAtTime(450, ctx.currentTime);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch {
    // Audio might be blocked by browser autoplay policies
  }
};

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'universal',
  anggotaList,
  bukuList,
  peminjamanList,
  settings,
  onScanResult,
  onFastLoan,
  onFastReturn,
  onRecordAttendance,
}) => {
  const [activeMode, setActiveMode] = useState<'universal' | 'sirkulasi' | 'presensi' | 'opac'>(defaultMode);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [lastScannedRaw, setLastScannedRaw] = useState<string | null>(null);
  const [scannedFeedback, setScannedFeedback] = useState<{
    type: 'success' | 'info' | 'warning';
    title: string;
    message: string;
  } | null>(null);

  // Sirkulasi Mode Specific State
  const [selectedMember, setSelectedMember] = useState<Anggota | null>(null);
  const [selectedBook, setSelectedBook] = useState<Buku | null>(null);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'reader-library-barcode';

  // Sync mode when defaultMode changes
  useEffect(() => {
    if (isOpen) {
      setActiveMode(defaultMode);
      setScannedFeedback(null);
      setLastScannedRaw(null);
      setSelectedMember(null);
      setSelectedBook(null);
    }
  }, [isOpen, defaultMode]);

  // Clean code input helper (remove spaces / prefixes)
  const cleanCode = (raw: string) => raw.trim().replace(/[\r\n]/g, '');

  // Look up scanned code in anggota or buku
  const resolveCode = (code: string) => {
    const cleaned = cleanCode(code).toLowerCase();

    // Check member (ID, NISN/NIP, or exact match)
    const foundMember = anggotaList.find(
      (a) =>
        a.id.toLowerCase() === cleaned ||
        a.nisnNip.toLowerCase() === cleaned ||
        a.nisnNip.replace(/[^0-9]/g, '') === cleaned.replace(/[^0-9]/g, '')
    );
    if (foundMember) {
      return { type: 'anggota' as const, member: foundMember };
    }

    // Check book (ID, ISBN, or clean ISBN)
    const foundBook = bukuList.find(
      (b) =>
        b.id.toLowerCase() === cleaned ||
        b.isbn.toLowerCase() === cleaned ||
        b.isbn.replace(/[^0-9]/g, '') === cleaned.replace(/[^0-9]/g, '')
    );
    if (foundBook) {
      return { type: 'buku' as const, book: foundBook };
    }

    return { type: 'unknown' as const };
  };

  // Main Barcode Handler
  const handleBarcodeScanned = (rawCode: string) => {
    const code = cleanCode(rawCode);
    if (!code) return;

    if (soundEnabled) playScannerBeep('success');
    setLastScannedRaw(code);

    const resolved = resolveCode(code);

    // Call external callback if provided
    if (onScanResult) {
      if (resolved.type === 'anggota') {
        onScanResult(code, 'anggota', resolved.member);
      } else if (resolved.type === 'buku') {
        onScanResult(code, 'buku', resolved.book);
      } else {
        onScanResult(code, 'unknown');
      }
    }

    // Process according to active mode
    if (activeMode === 'presensi') {
      if (resolved.type === 'anggota') {
        if (onRecordAttendance) {
          onRecordAttendance(resolved.member);
        }
        setScannedFeedback({
          type: 'success',
          title: `Selamat Datang, ${resolved.member.nama}!`,
          message: `Presensi kehadiran anggota [${resolved.member.id}] (${resolved.member.kelas}) berhasil dicatat otomatis di Buku Tamu.`,
        });
      } else {
        if (soundEnabled) playScannerBeep('alert');
        setScannedFeedback({
          type: 'warning',
          title: 'Kartu Tidak Dikenali',
          message: `Kode [${code}] bukan kartu anggota terdaftar. Pastikan menghadapkan barcode kartu anggota siswa/guru ke kamera.`,
        });
      }
    } else if (activeMode === 'sirkulasi') {
      if (resolved.type === 'anggota') {
        setSelectedMember(resolved.member);
        setScannedFeedback({
          type: 'info',
          title: `Anggota Dipilih: ${resolved.member.nama}`,
          message: `Silakan scan barcode buku yang akan dipinjamkan atau dikembalikan oleh ${resolved.member.nama}.`,
        });
      } else if (resolved.type === 'buku') {
        setSelectedBook(resolved.book);
        const book = resolved.book;

        // Check if book is currently borrowed by the selected member
        if (selectedMember) {
          const activeLoan = peminjamanList.find(
            (p) => p.anggotaId === selectedMember.id && p.bukuId === book.id && p.status === 'Dipinjam'
          );
          if (activeLoan) {
            setScannedFeedback({
              type: 'warning',
              title: `Buku Sedang Dipinjam Oleh ${selectedMember.nama}`,
              message: `Buku "${book.judul}" tercatat dipinjam pada transaksi [${activeLoan.id}]. Anda dapat langsung klik 'Kembalikan Kilat' di bawah.`,
            });
          } else {
            setScannedFeedback({
              type: 'success',
              title: `Buku Terpilih: ${book.judul}`,
              message: `Lokasi Rak: ${book.rak} · Stok Tersedia: ${book.stok} eksemplar. Siap untuk diproses pinjam.`,
            });
          }
        } else {
          // No member selected yet, check who is currently borrowing this book
          const activeLoan = peminjamanList.find((p) => p.bukuId === book.id && p.status === 'Dipinjam');
          if (activeLoan) {
            const borrower = anggotaList.find((a) => a.id === activeLoan.anggotaId);
            setScannedFeedback({
              type: 'warning',
              title: `Buku Sedang Dipinjam [${activeLoan.id}]`,
              message: `Buku "${book.judul}" saat ini dipinjam oleh ${borrower?.nama || activeLoan.anggotaId} (${borrower?.kelas || '-'}). Klik 'Kembalikan Kilat' untuk memproses pengembalian.`,
            });
          } else {
            setScannedFeedback({
              type: 'info',
              title: `Buku Terdeteksi: ${book.judul}`,
              message: `Stok Tersedia: ${book.stok} | Rak: ${book.rak}. Scan kartu anggota untuk meminjamkan buku ini.`,
            });
          }
        }
      } else {
        if (soundEnabled) playScannerBeep('alert');
        setScannedFeedback({
          type: 'warning',
          title: 'Barcode Tidak Ditemukan',
          message: `Kode [${code}] belum terdaftar sebagai Anggota maupun Koleksi Buku di sistem perpustakaan.`,
        });
      }
    } else if (activeMode === 'opac') {
      if (resolved.type === 'buku') {
        setSelectedBook(resolved.book);
        setScannedFeedback({
          type: 'success',
          title: `[${resolved.book.id}] ${resolved.book.judul}`,
          message: `Penulis: ${resolved.book.penulis} · Rak: ${resolved.book.rak} · Tersedia: ${resolved.book.stok} / ${resolved.book.totalEksemplar} Eks · DDC ${resolved.book.ddc}`,
        });
      } else {
        setScannedFeedback({
          type: 'warning',
          title: 'Bukan Barcode Buku',
          message: `Kode [${code}] bukan barcode buku perpustakaan.`,
        });
      }
    } else {
      // Universal mode
      if (resolved.type === 'anggota') {
        setSelectedMember(resolved.member);
        setScannedFeedback({
          type: 'success',
          title: `Kartu Anggota Terdeteksi`,
          message: `[${resolved.member.id}] ${resolved.member.nama} (${resolved.member.kelas} · ${resolved.member.jenis}).`,
        });
      } else if (resolved.type === 'buku') {
        setSelectedBook(resolved.book);
        setScannedFeedback({
          type: 'success',
          title: `Barcode Buku Terdeteksi`,
          message: `[${resolved.book.id}] ${resolved.book.judul} · Rak ${resolved.book.rak} (Stok: ${resolved.book.stok}).`,
        });
      } else {
        setScannedFeedback({
          type: 'warning',
          title: 'Kode Tidak Dikenali',
          message: `Kode [${code}] tidak cocok dengan anggota atau buku mana pun.`,
        });
      }
    }
  };

  // Hardware Laser Scanner Listener (Wedge barcode scanner typing fast)
  useEffect(() => {
    if (!isOpen) return;

    let buffer = '';
    let lastKeyTime = Date.now();

    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is currently typing in an input text field inside modal, don't hijack unless it's Enter
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      const currentTime = Date.now();
      const diff = currentTime - lastKeyTime;
      lastKeyTime = currentTime;

      if (e.key === 'Enter') {
        if (buffer.length >= 2 && !isInput) {
          e.preventDefault();
          handleBarcodeScanned(buffer);
          buffer = '';
        }
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Typical barcode scanner outputs characters with < 50ms intervals
        if (diff > 120 && buffer.length > 0) {
          buffer = ''; // Reset buffer if delay too long
        }
        buffer += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeMode, selectedMember, anggotaList, bukuList, peminjamanList, soundEnabled]);

  // Start Camera via html5-qrcode
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (html5QrCodeRef.current) {
        await html5QrCodeRef.current.stop().catch(() => {});
      }

      const formats = [
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.CODE_39,
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.QR_CODE,
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.UPC_E,
      ];

      const html5QrCode = new Html5Qrcode(scannerContainerId, {
        formatsToSupport: formats,
        verbose: false,
      });
      html5QrCodeRef.current = html5QrCode;

      const config = {
        fps: 15,
        qrbox: { width: 280, height: 180 },
        aspectRatio: 1.333,
      };

      await html5QrCode.start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          handleBarcodeScanned(decodedText);
        },
        () => {
          // scanning frame callback - ignore frame misses
        }
      );

      setIsCameraActive(true);
    } catch (err: unknown) {
      console.warn('Camera start error:', err);
      const errMsg = err instanceof Error ? err.message : String(err);
      if (errMsg.includes('NotAllowedError') || errMsg.includes('Permission')) {
        setCameraError('Izin akses kamera ditolak atau dinonaktifkan di browser. Anda dapat menggunakan Scanner USB atau tombol Simulasi Barcode di bawah.');
      } else {
        setCameraError('Kamera tidak terdeteksi atau sedang digunakan aplikasi lain. Gunakan input manual atau scanner USB.');
      }
      setIsCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch {
        // ignore
      }
      html5QrCodeRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Cleanup camera on unmount or modal close
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* MODAL HEADER */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-600 rounded-xl text-white">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Pemindai Barcode Standar Perpustakaan
                </h3>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-semibold rounded-full border border-emerald-500/30">
                  SNP / SLiMS Ready
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                Mendukung Kamera Web/HP, Laser Scanner USB/Bluetooth, & Presensi Otomatis.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Matikan Suara Beep' : 'Nyalakan Suara Beep'}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* MODE SWITCHER TABS */}
        <div className="px-5 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs shrink-0">
          <button
            onClick={() => setActiveMode('sirkulasi')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeMode === 'sirkulasi'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
            }`}
          >
            <HandHeart className="w-3.5 h-3.5" />
            <span>Sirkulasi Kilat</span>
          </button>
          <button
            onClick={() => setActiveMode('presensi')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeMode === 'presensi'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Kios Presensi Tamu</span>
          </button>
          <button
            onClick={() => setActiveMode('opac')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeMode === 'opac'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Cek Info Buku (OPAC)</span>
          </button>
          <button
            onClick={() => setActiveMode('universal')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeMode === 'universal'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>Scan Bebas</span>
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* CAMERA VIEWER & SCANNER ZONE */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 text-center min-h-[220px] flex flex-col items-center justify-center p-4">
            {/* HTML5 QRCODE CONTAINER ELEMENT */}
            <div
              id={scannerContainerId}
              className={`w-full max-w-sm rounded-xl overflow-hidden ${
                isCameraActive ? 'block' : 'hidden'
              }`}
            />

            {!isCameraActive && (
              <div className="space-y-3 py-6 px-4 max-w-md">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-800/80 border border-slate-700 text-emerald-400 flex items-center justify-center">
                  <Camera className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Kamera Pemindai Siap Digunakan
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Arahkan kartu anggota perpustakaan atau label barcode buku di depan kamera untuk pemindaian otomatis.
                  </p>
                </div>
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-colors inline-flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Camera className="w-4 h-4" />
                  <span>Nyalakan Kamera Web / HP</span>
                </button>
              </div>
            )}

            {isCameraActive && (
              <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
                <button
                  onClick={stopCamera}
                  className="px-2.5 py-1 bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Matikan Kamera
                </button>
              </div>
            )}

            {/* Target Laser Overlay when active */}
            {isCameraActive && (
              <div className="pointer-events-none absolute inset-x-8 top-1/2 -translate-y-1/2 flex items-center justify-center">
                <div className="w-56 h-36 border-2 border-emerald-400/80 rounded-xl relative shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                  <div className="absolute top-1/2 inset-x-0 h-0.5 bg-rose-500 shadow-[0_0_8px_#f43f5e] animate-pulse" />
                  <div className="absolute bottom-1 inset-x-0 text-[10px] text-emerald-300 font-mono text-center">
                    Arahkan Barcode di Kotak Ini
                  </div>
                </div>
              </div>
            )}

            {cameraError && (
              <div className="mt-3 p-3 bg-amber-950/80 border border-amber-800/80 rounded-xl text-amber-200 text-xs flex items-start gap-2 text-left max-w-md">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>{cameraError}</div>
              </div>
            )}

            <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
              <Keyboard className="w-3.5 h-3.5 text-emerald-400" />
              <span>Laser Scanner USB aktif: Cukup scan barcode dengan alat scanner fisik kapan saja.</span>
            </div>
          </div>

          {/* INPUT MANUAL BARCODE */}
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col sm:flex-row items-center gap-2">
            <div className="text-xs font-semibold text-slate-700 whitespace-nowrap flex items-center gap-1.5">
              <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ketik / Scan Manual:</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualCode.trim()) {
                  handleBarcodeScanned(manualCode.trim());
                  setManualCode('');
                }
              }}
              className="flex-1 flex items-center gap-2 w-full"
            >
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Masukkan ID Anggota (ANG-001) / Kode Buku (BK-001) / ISBN..."
                className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-emerald-600"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg text-xs cursor-pointer whitespace-nowrap"
              >
                Proses
              </button>
            </form>
          </div>

          {/* SCAN FEEDBACK & TRANSACTION CARD */}
          {scannedFeedback && (
            <div
              className={`p-4 rounded-xl border flex flex-col gap-2.5 transition-all ${
                scannedFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : scannedFeedback.type === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-blue-50 border-blue-200 text-blue-950'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  {scannedFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  )}
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm">{scannedFeedback.title}</h5>
                    <p className="text-xs mt-0.5 leading-relaxed opacity-90">{scannedFeedback.message}</p>
                  </div>
                </div>
                {lastScannedRaw && (
                  <span className="font-mono text-[10px] px-2 py-0.5 bg-white/80 rounded border font-semibold tabular-nums">
                    {lastScannedRaw}
                  </span>
                )}
              </div>

              {/* FAST CIRCULATION DESK ACTIONS */}
              {activeMode === 'sirkulasi' && (
                <div className="pt-2 border-t border-slate-200/60 mt-1 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-mono">
                    {selectedMember ? (
                      <span className="text-slate-700">
                        Peminjam: <strong className="text-slate-900">{selectedMember.nama}</strong> ({selectedMember.kelas})
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">Belum ada anggota dipilih. Scan kartu anggota terlebih dahulu.</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Return Action if book is borrowed */}
                    {selectedBook &&
                      (() => {
                        const activeTrx = peminjamanList.find(
                          (p) =>
                            p.bukuId === selectedBook.id &&
                            p.status === 'Dipinjam' &&
                            (!selectedMember || p.anggotaId === selectedMember.id)
                        );
                        if (activeTrx && onFastReturn) {
                          return (
                            <button
                              onClick={() => {
                                onFastReturn(activeTrx.id);
                                if (soundEnabled) playScannerBeep('success');
                                setScannedFeedback({
                                  type: 'success',
                                  title: 'Pengembalian Kilat Berhasil',
                                  message: `Buku "${selectedBook.judul}" pada transaksi [${activeTrx.id}] berhasil dikembalikan.`,
                                });
                                setSelectedBook(null);
                              }}
                              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Kembalikan Kilat [TRX: {activeTrx.id}]</span>
                            </button>
                          );
                        }
                        return null;
                      })()}

                    {/* Loan Action if book and member are selected and book has stock */}
                    {selectedMember && selectedBook && selectedBook.stok > 0 && onFastLoan && (
                      <button
                        onClick={() => {
                          onFastLoan(selectedMember.id, selectedBook.id);
                          if (soundEnabled) playScannerBeep('success');
                          setScannedFeedback({
                            type: 'success',
                            title: 'Peminjaman Kilat Berhasil',
                            message: `Buku "${selectedBook.judul}" berhasil dipinjamkan kepada ${selectedMember.nama} (${selectedMember.kelas}).`,
                          });
                          setSelectedBook(null);
                        }}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <HandHeart className="w-3.5 h-3.5" />
                        <span>Pinjamkan Sekarang</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SIMULASI CEPAT / TEST BARCODE CHIPS (Ideal for quick demo without physical cards) */}
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Simulasi Scan Barcode (Klik untuk Memindai Instan)</span>
              </span>
              <span className="text-[11px] text-slate-500">
                Uji coba pemindai tanpa perlu mencetak barcode fisik
              </span>
            </div>

            <div className="space-y-2">
              <div>
                <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">
                  Barcode Kartu Anggota (Siswa & Guru):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {anggotaList.slice(0, 5).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => handleBarcodeScanned(a.id)}
                      className="px-2.5 py-1 bg-white hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-lg text-xs font-mono transition-colors text-slate-800 flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <Users className="w-3 h-3 text-emerald-600" />
                      <span>{a.id}</span>
                      <span className="text-slate-400 font-sans text-[11px]">({a.nama.split(' ')[0]})</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">
                  Barcode Koleksi Buku (Kode & ISBN):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {bukuList.slice(0, 5).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleBarcodeScanned(b.id)}
                      className="px-2.5 py-1 bg-white hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-lg text-xs font-mono transition-colors text-slate-800 flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <BookOpen className="w-3 h-3 text-blue-600" />
                      <span>{b.id}</span>
                      <span className="text-slate-400 font-sans text-[11px] truncate max-w-[120px]">
                        ({b.judul})
                      </span>
                    </button>
                  ))}
                  {bukuList[0]?.isbn && (
                    <button
                      type="button"
                      onClick={() => handleBarcodeScanned(bukuList[0].isbn)}
                      className="px-2.5 py-1 bg-white hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-lg text-xs font-mono transition-colors text-slate-800 flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <BookOpen className="w-3 h-3 text-blue-600" />
                      <span>ISBN {bukuList[0].isbn}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-5 py-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs shrink-0">
          <div className="text-slate-500 text-[11px]">
            Format barcode: Code 128, Code 39, EAN-13, EAN-8, QR Code (Standar Perpusnas)
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
