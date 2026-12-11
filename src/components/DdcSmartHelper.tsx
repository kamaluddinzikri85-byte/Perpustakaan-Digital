import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Info,
  Layers,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { DDC_DETAILED_DATABASE, getDdcSuggestions } from '../data/ddcKnowledge';

interface DdcSmartHelperProps {
  judul: string;
  kategori: string;
  currentDdc: string;
  onSelectDdc: (code: string, suggestedRak?: string) => void;
  onOpenDdcExplorer?: () => void;
}

export const DdcSmartHelper: React.FC<DdcSmartHelperProps> = ({
  judul,
  kategori,
  currentDdc,
  onSelectDdc,
  onOpenDdcExplorer,
}) => {
  const [showCatalogBrowser, setShowCatalogBrowser] = useState(false);
  const [browserSearch, setBrowserSearch] = useState('');

  // Compute smart suggestions based on real-time title and category
  const suggestions = useMemo(() => {
    return getDdcSuggestions(judul, kategori);
  }, [judul, kategori]);

  // Filter for manual browser
  const filteredDatabase = useMemo(() => {
    if (!browserSearch.trim()) return DDC_DETAILED_DATABASE;
    const q = browserSearch.toLowerCase().trim();
    return DDC_DETAILED_DATABASE.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.mainClass.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [browserSearch]);

  const hasHighConfidence = suggestions.some((s) => s.confidence === 'Akurasi Tinggi');

  return (
    <div className="bg-gradient-to-r from-emerald-50/80 via-teal-50/50 to-slate-50 border border-emerald-200/90 rounded-xl p-3.5 space-y-2.5 transition-all">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-emerald-600 text-white rounded-lg shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-emerald-950 tracking-tight">
                DDC Smart Helper
              </span>
              <span className="px-1.5 py-0.2 bg-emerald-600/10 text-emerald-800 text-[10px] font-semibold rounded-md border border-emerald-600/20">
                Otomatis
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {judul.trim()
                ? `Menganalisis judul "${judul.length > 28 ? judul.substring(0, 28) + '...' : judul}" & kategori ${kategori}`
                : 'Ketik judul buku di bawah untuk mendapatkan rekomendasi nomor klasifikasi DDC secara otomatis.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenDdcExplorer && (
            <button
              type="button"
              onClick={onOpenDdcExplorer}
              className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer bg-emerald-100/80 hover:bg-emerald-200/80 px-2 py-1 rounded-lg border border-emerald-300 shadow-2xs transition-colors shrink-0"
              title="Buka Penjelajah DDC Lengkap & Otomatisasi Metadata"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-700" />
              <span>DDC Explorer</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowCatalogBrowser(!showCatalogBrowser)}
            className="text-[11px] font-semibold text-slate-700 hover:text-slate-900 flex items-center gap-1 cursor-pointer bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs hover:bg-slate-50 transition-colors shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>{showCatalogBrowser ? 'Tutup' : 'Indeks'}</span>
            {showCatalogBrowser ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* SUGGESTION CHIPS / CARDS */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-700">
            Saran Kode Klasifikasi Terbaik:
          </span>
          {currentDdc && (
            <span className="text-slate-500 font-mono">
              Kode saat ini: <strong className="text-slate-900 font-bold">{currentDdc}</strong>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {suggestions.map((item) => {
            const isApplied = currentDdc.trim() === item.code;
            return (
              <div
                key={item.code}
                onClick={() => onSelectDdc(item.code, item.defaultRak)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 relative group ${
                  isApplied
                    ? 'bg-emerald-100/80 border-emerald-400 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'bg-white hover:bg-emerald-50/70 border-slate-200 hover:border-emerald-300 shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-slate-900 text-emerald-300 font-mono font-bold text-xs rounded-md shadow-2xs">
                      {item.code}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-full border ${
                        item.confidence === 'Akurasi Tinggi'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : item.confidence === 'Akurasi Sedang'
                            ? 'bg-blue-50 text-blue-700 border-blue-300'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {item.confidence}
                    </span>
                  </div>

                  {isApplied ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <Check className="w-3.5 h-3.5" />
                      <span>Dipilih</span>
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-emerald-600 group-hover:underline flex items-center gap-0.5">
                      <Zap className="w-3 h-3 text-emerald-500" />
                      <span>Terapkan</span>
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-900 leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                    {item.reason}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-100">
                  <span>Kelas: {item.mainClass.split(' - ')[0]}</span>
                  <span className="text-slate-600">Saran: {item.defaultRak}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* EXPANDABLE DDC BROWSER / MANUAL SEARCH */}
      {showCatalogBrowser && (
        <div className="mt-3 pt-3 border-t border-emerald-200/80 space-y-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                value={browserSearch}
                onChange={(e) => setBrowserSearch(e.target.value)}
                placeholder="Cari subjek DDC (contoh: matematika, cerita rakyat, agama, nabi, komik)..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>
            {browserSearch && (
              <button
                type="button"
                onClick={() => setBrowserSearch('')}
                className="px-2 py-1 text-xs text-slate-500 hover:text-slate-800"
              >
                Reset
              </button>
            )}
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100">
            {filteredDatabase.map((d) => (
              <div
                key={d.code}
                onClick={() => onSelectDdc(d.code, d.defaultRak)}
                className="pt-1.5 pb-1 flex items-center justify-between gap-3 text-xs hover:bg-emerald-50/60 p-1.5 rounded-lg cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded text-[11px] shrink-0">
                    {d.code}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-800 truncate">{d.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {d.mainClass} · Rak: {d.defaultRak}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-semibold shrink-0"
                >
                  Pilih
                </button>
              </div>
            ))}
          </div>

          {onOpenDdcExplorer && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-500">
                Pangkalan data klasifikasi DDC 42+ kelas standar
              </span>
              <button
                type="button"
                onClick={onOpenDdcExplorer}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer hover:underline"
              >
                <Compass className="w-3.5 h-3.5 text-emerald-600" />
                <span>Buka DDC Explorer Lengkap & Auto-fill →</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
