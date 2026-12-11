import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Copy,
  ExternalLink,
  Filter,
  Layers,
  Plus,
  Search,
  Sparkles,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import {
  AutoPopulateOptions,
  DDC_DETAILED_DATABASE,
  DDC_MAIN_CLASSES,
  DdcClassDetail,
  populateBookMetadataFromDdc,
} from '../data/ddcKnowledge';
import { Buku } from '../types/library';

interface DdcExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeBuku?: Buku | null;
  bukuCatalog?: Buku[];
  onApplyClassification?: (populatedData: Partial<Buku>, appliedFields: string[]) => void;
  onOpenAddBookWithDdc?: (populatedData: Partial<Buku>) => void;
}

export const DdcExplorerModal: React.FC<DdcExplorerModalProps> = ({
  isOpen,
  onClose,
  activeBuku,
  bukuCatalog = [],
  onApplyClassification,
  onOpenAddBookWithDdc,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMainClass, setSelectedMainClass] = useState('ALL');
  const [selectedKategori, setSelectedKategori] = useState('ALL');
  const [selectedDdcCode, setSelectedDdcCode] = useState<string>('510');
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [appliedFeedback, setAppliedFeedback] = useState(false);

  // Auto-populate toggles
  const [populateOptions, setPopulateOptions] = useState<AutoPopulateOptions>({
    populateDdc: true,
    populateKategori: true,
    populateRak: true,
    populateSinopsis: true,
    populateJudul: false,
    overwriteExisting: false,
  });

  // Calculate book holdings count per DDC code
  const holdingsMap = useMemo(() => {
    const map = new Map<string, Buku[]>();
    for (const b of bukuCatalog) {
      const code = (b.ddc || '').trim();
      const list = map.get(code) || [];
      list.push(b);
      map.set(code, list);
    }
    return map;
  }, [bukuCatalog]);

  // Filtered DDC items
  const filteredItems = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();

    return DDC_DETAILED_DATABASE.filter((item) => {
      // Main class filter (000, 100, etc.)
      if (selectedMainClass !== 'ALL') {
        if (!item.code.startsWith(selectedMainClass.charAt(0))) {
          return false;
        }
      }

      // Category filter
      if (selectedKategori !== 'ALL') {
        if (item.kategori !== selectedKategori) {
          return false;
        }
      }

      // Text query
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.mainClass.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q) ||
        item.defaultRak.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [searchTerm, selectedMainClass, selectedKategori]);

  // Ensure an item is selected
  const activeItem: DdcClassDetail = useMemo(() => {
    const found = DDC_DETAILED_DATABASE.find((d) => d.code === selectedDdcCode);
    if (found) return found;
    return filteredItems[0] || DDC_DETAILED_DATABASE[0];
  }, [selectedDdcCode, filteredItems]);

  // Preview populated metadata
  const previewPopulated = useMemo(() => {
    if (!activeItem) return null;
    return populateBookMetadataFromDdc(activeItem.code, activeBuku || {}, populateOptions);
  }, [activeItem, activeBuku, populateOptions]);

  // Holdings for currently selected item
  const selectedHoldings = useMemo(() => {
    if (!activeItem) return [];
    return holdingsMap.get(activeItem.code) || [];
  }, [activeItem, holdingsMap]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (!activeItem) return;
    const { populatedData, appliedFields } = populateBookMetadataFromDdc(
      activeItem.code,
      activeBuku || {},
      populateOptions
    );

    if (onApplyClassification) {
      onApplyClassification(populatedData, appliedFields);
      setAppliedFeedback(true);
      setTimeout(() => {
        setAppliedFeedback(false);
        onClose();
      }, 700);
    } else if (onOpenAddBookWithDdc) {
      onOpenAddBookWithDdc(populatedData);
      onClose();
    }
  };

  const handleCreateNewBook = () => {
    if (!activeItem) return;
    const { populatedData } = populateBookMetadataFromDdc(
      activeItem.code,
      {},
      {
        populateDdc: true,
        populateKategori: true,
        populateRak: true,
        populateSinopsis: true,
        populateJudul: true,
        overwriteExisting: true,
      }
    );
    if (onOpenAddBookWithDdc) {
      onOpenAddBookWithDdc(populatedData);
      onClose();
    }
  };

  const handleCopyCitation = () => {
    if (!activeItem) return;
    const text = `DDC ${activeItem.code} - ${activeItem.name} (${activeItem.mainClass}) · Lokasi Rak: ${activeItem.defaultRak}`;
    navigator.clipboard.writeText(text);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* MODAL HEADER */}
        <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-xs border border-white/15">
              <Compass className="w-5 h-5 text-emerald-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-tight">
                  DDC Explorer
                </h2>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-200 text-[10px] font-bold rounded-md border border-emerald-400/30 uppercase tracking-wider">
                  Dewey Decimal Tool
                </span>
                {activeBuku && (
                  <span className="hidden sm:inline-flex px-2 py-0.5 bg-amber-500/20 text-amber-200 text-[10px] font-semibold rounded-md border border-amber-400/30">
                    Mode Pengisian Formulir Buku
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-100/80">
                Pangkalan data klasifikasi DDC standar perpustakaan sekolah & otomatisasi metadata buku.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Tutup DDC Explorer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SEARCH & FILTERS BAR */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3 shrink-0">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nomor DDC (510), subjek (matematika, dongeng), atau kata kunci (pecahan, robot)..."
                className="w-full pl-10 pr-9 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/10 shadow-2xs font-medium text-slate-800 placeholder-slate-400"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Dropdown */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500 hidden sm:block" />
              <select
                value={selectedKategori}
                onChange={(e) => setSelectedKategori(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600 shadow-2xs cursor-pointer"
              >
                <option value="ALL">Semua Kategori Koleksi</option>
                <option value="Pelajaran">Pelajaran</option>
                <option value="Fiksi / Cerita">Fiksi / Cerita</option>
                <option value="Sains & Teknologi">Sains & Teknologi</option>
                <option value="Ensiklopedia / Referensi">Ensiklopedia / Referensi</option>
                <option value="Agama">Agama</option>
                <option value="Sejarah & Budaya">Sejarah & Budaya</option>
                <option value="Umum">Umum</option>
              </select>

              <span className="px-2.5 py-1.5 bg-emerald-100 text-emerald-800 font-mono text-xs font-bold rounded-xl shrink-0">
                {filteredItems.length} Kelas
              </span>
            </div>
          </div>

          {/* 10 Major Classes Quick Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            {DDC_MAIN_CLASSES.map((mc) => {
              const isSelected = selectedMainClass === mc.code;
              return (
                <button
                  key={mc.code}
                  type="button"
                  onClick={() => setSelectedMainClass(mc.code)}
                  className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer text-xs ${
                    isSelected
                      ? 'bg-emerald-700 text-white shadow-xs font-semibold'
                      : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span>{mc.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MAIN BODY: SPLIT VIEW (LIST & INSPECTOR) */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* LEFT: RESULTS LIST */}
          <div className="w-full md:w-5/12 border-r border-slate-200 overflow-y-auto p-3 space-y-2 bg-slate-50/50">
            {filteredItems.length === 0 ? (
              <div className="p-8 text-center text-slate-500 space-y-2">
                <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-700">
                  Tidak ditemukan klasifikasi DDC yang cocok.
                </p>
                <p className="text-[11px] text-slate-400">
                  Coba kata kunci lain atau pilih tab "Semua Kelas DDC".
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedMainClass('ALL');
                    setSelectedKategori('ALL');
                  }}
                  className="mt-2 px-3 py-1 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Reset Pencarian
                </button>
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = item.code === activeItem?.code;
                const bookCount = holdingsMap.get(item.code)?.length || 0;

                return (
                  <div
                    key={item.code}
                    onClick={() => setSelectedDdcCode(item.code)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer relative group ${
                      isSelected
                        ? 'bg-emerald-50/90 border-emerald-400 ring-2 ring-emerald-500/20 shadow-xs'
                        : 'bg-white hover:bg-white/90 border-slate-200 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-mono font-bold text-xs px-2 py-0.5 rounded-md ${
                            isSelected
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-900 text-emerald-300'
                          }`}
                        >
                          {item.code}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500 px-1.5 py-0.2 bg-slate-100 rounded">
                          {item.kategori}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {bookCount > 0 && (
                          <span
                            title={`${bookCount} buku di perpustakaan menggunakan DDC ini`}
                            className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded-md bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-0.5"
                          >
                            <BookOpen className="w-2.5 h-2.5" />
                            {bookCount} buku
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-slate-400">
                          {item.defaultRak}
                        </span>
                      </div>
                    </div>

                    <div className="mt-1.5">
                      <h4 className="text-xs font-bold text-slate-900 leading-snug group-hover:text-emerald-950">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="truncate max-w-[200px]">{item.mainClass}</span>
                      <ChevronRight
                        className={`w-3.5 h-3.5 transition-transform ${
                          isSelected
                            ? 'text-emerald-700 translate-x-0.5'
                            : 'text-slate-300 group-hover:translate-x-0.5'
                        }`}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT: DETAIL INSPECTOR & AUTO-POPULATE ACTION CENTER */}
          <div className="w-full md:w-7/12 overflow-y-auto p-4 sm:p-5 flex flex-col justify-between space-y-5 bg-white">
            {activeItem && (
              <div className="space-y-5">
                {/* CLASSIFICATION HERO */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white shadow-md space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xl sm:text-2xl font-black text-emerald-300 tracking-wider bg-white/10 px-3 py-1 rounded-xl border border-white/15 shadow-inner">
                        {activeItem.code}
                      </span>
                      <div>
                        <span className="text-[11px] font-semibold text-emerald-200/90 block">
                          {activeItem.mainClass}
                        </span>
                        <span className="text-[10px] text-slate-300 font-mono">
                          Lokasi Koleksi: {activeItem.defaultRak}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleCopyCitation}
                      className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-white/10"
                      title="Salin Rujukan DDC"
                    >
                      {copyFeedback ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300 font-semibold">Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-300" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {activeItem.name}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {activeItem.description}
                    </p>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 text-xs">
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-200 rounded-md border border-emerald-400/30 text-[11px]">
                      Kategori: <strong>{activeItem.kategori}</strong>
                    </span>
                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-200 rounded-md border border-blue-400/30 text-[11px]">
                      Rak Rekomendasi: <strong>{activeItem.defaultRak}</strong>
                    </span>
                    {selectedHoldings.length > 0 && (
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-200 rounded-md border border-amber-400/30 text-[11px]">
                        {selectedHoldings.length} Buku Terdaftar
                      </span>
                    )}
                  </div>
                </div>

                {/* CALL NUMBER & SPINE LABEL PREVIEW */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      Pratinjau Nomor Panggil Punggung Buku (Call Number)
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Standar Perpustakaan Sekolah
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Simulated Spine Label */}
                    <div className="w-24 p-2 bg-white rounded-lg border-2 border-dashed border-slate-300 shadow-2xs text-center font-mono text-xs space-y-0.5">
                      <div className="font-bold text-slate-900 border-b border-slate-200 pb-0.5">
                        {activeItem.code}
                      </div>
                      <div className="font-bold text-emerald-700 uppercase">
                        {activeBuku?.penulis
                          ? activeBuku.penulis.substring(0, 3).toUpperCase()
                          : 'PEN'}
                      </div>
                      <div className="font-semibold text-slate-600 lowercase">
                        {activeBuku?.judul
                          ? activeBuku.judul.trim().charAt(0).toLowerCase()
                          : 'j'}
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <div>
                        <strong>Baris 1:</strong> Kode DDC Klasifikasi (
                        <span className="font-mono font-bold text-slate-900">
                          {activeItem.code}
                        </span>
                        )
                      </div>
                      <div>
                        <strong>Baris 2:</strong> 3 Huruf Pertama Nama Pengarang Utama
                      </div>
                      <div>
                        <strong>Baris 3:</strong> 1 Huruf Pertama Judul Buku (huruf kecil)
                      </div>
                    </div>
                  </div>
                </div>

                {/* KEYWORDS TAGS */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Kata Kunci & Ruang Lingkup Materi:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeItem.keywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => setSearchTerm(kw)}
                        className="text-[11px] px-2 py-0.5 bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 rounded-md border border-slate-200 transition-colors cursor-pointer"
                        title={`Filter pencarian untuk "${kw}"`}
                      >
                        #{kw}
                      </button>
                    ))}
                  </div>
                </div>

                {/* EXISTING HOLDINGS IN CATALOG */}
                {selectedHoldings.length > 0 && (
                  <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-blue-950 flex items-center gap-1.5">
                        <BookMarked className="w-3.5 h-3.5 text-blue-600" />
                        Koleksi Perpustakaan Saat Ini dengan DDC {activeItem.code} (
                        {selectedHoldings.length} Judul)
                      </span>
                    </div>
                    <div className="max-h-24 overflow-y-auto space-y-1 pr-1 text-xs">
                      {selectedHoldings.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between bg-white px-2.5 py-1 rounded-lg border border-blue-100 text-[11px]"
                        >
                          <span className="font-semibold text-slate-800 truncate mr-2">
                            [{b.id}] {b.judul}
                          </span>
                          <span className="font-mono text-slate-500 text-[10px] shrink-0">
                            Stok: {b.stok}/{b.totalEksemplar} Eks
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AUTO-POPULATE CONFIGURATION PANEL */}
                <div className="p-4 rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-teal-50/30 to-slate-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1 bg-emerald-600 text-white rounded-md">
                        <Zap className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-emerald-950">
                          Otomatisasi Metadata Buku (Auto-Populate)
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Pilih atribut metadata yang ingin diisi otomatis ke formulir buku:
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-300">
                      <input
                        type="checkbox"
                        checked={populateOptions.populateDdc}
                        onChange={(e) =>
                          setPopulateOptions({
                            ...populateOptions,
                            populateDdc: e.target.checked,
                          })
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>
                        Kode DDC: <strong className="font-mono">{activeItem.code}</strong>
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-300">
                      <input
                        type="checkbox"
                        checked={populateOptions.populateKategori}
                        onChange={(e) =>
                          setPopulateOptions({
                            ...populateOptions,
                            populateKategori: e.target.checked,
                          })
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>
                        Kategori: <strong>{activeItem.kategori}</strong>
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-300">
                      <input
                        type="checkbox"
                        checked={populateOptions.populateRak}
                        onChange={(e) =>
                          setPopulateOptions({
                            ...populateOptions,
                            populateRak: e.target.checked,
                          })
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>
                        Lokasi Rak: <strong>{activeItem.defaultRak}</strong>
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-300">
                      <input
                        type="checkbox"
                        checked={populateOptions.populateSinopsis}
                        onChange={(e) =>
                          setPopulateOptions({
                            ...populateOptions,
                            populateSinopsis: e.target.checked,
                          })
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>Ringkasan / Sinopsis Subjek</span>
                    </label>

                    {(!activeBuku?.judul || activeBuku.judul.trim() === '') && (
                      <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-300 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={populateOptions.populateJudul}
                          onChange={(e) =>
                            setPopulateOptions({
                              ...populateOptions,
                              populateJudul: e.target.checked,
                            })
                          }
                          className="rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>
                          Saran Judul:{' '}
                          <em>"{activeItem.suggestedTitlePrefix || activeItem.name}"</em>
                        </span>
                      </label>
                    )}
                  </div>

                  {/* PREVIEW OF CHANGES */}
                  {activeBuku && (
                    <div className="p-2.5 bg-emerald-100/60 rounded-lg border border-emerald-300 text-[11px] text-emerald-900 space-y-1">
                      <div className="font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Target Formulir Buku:</span>
                        <strong className="text-slate-900">
                          {activeBuku.id || 'Buku Baru'} ·{' '}
                          {activeBuku.judul || '(Judul belum diisi)'}
                        </strong>
                      </div>
                      <div className="text-[10px] text-emerald-800">
                        Atribut yang akan diperbarui:{' '}
                        {previewPopulated?.appliedFields.join(', ') || 'Tidak ada'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ACTION BUTTONS FOOTER */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-emerald-600" />
                <span>
                  Klasifikasi Terpilih: <strong>DDC {activeItem.code}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer w-full sm:w-auto"
                >
                  Tutup
                </button>

                {onApplyClassification && (
                  <button
                    type="button"
                    onClick={handleApply}
                    className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md w-full sm:w-auto ${
                      appliedFeedback
                        ? 'bg-emerald-800 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-lg'
                    }`}
                  >
                    {appliedFeedback ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Berhasil Diterapkan!</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        <span>Terapkan ke Formulir Buku</span>
                      </>
                    )}
                  </button>
                )}

                {onOpenAddBookWithDdc && !onApplyClassification && (
                  <button
                    type="button"
                    onClick={handleCreateNewBook}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Buku dengan DDC Ini</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
