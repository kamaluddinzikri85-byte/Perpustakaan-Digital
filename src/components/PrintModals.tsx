import React, { useEffect, useRef, useState } from 'react';
import { Printer, X } from 'lucide-react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { Anggota, Buku, Peminjaman, SchoolSettings } from '../types/library';
import { getCallNumber } from '../data/defaultData';

/**
 * Generates an authentic scannable QR Code as DataURL
 */
export function QRCodeGraphic({
  value,
  size = 48,
  className = '',
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    if (!value) return;

    QRCode.toDataURL(value, {
      margin: 1,
      width: Math.max(size * 2, 96),
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (isMounted) setDataUrl(url);
      })
      .catch((err) => {
        console.error('QR code generation error:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: `${size}px`, height: `${size}px` }}
        className={`bg-slate-100 rounded flex items-center justify-center text-[8px] text-slate-400 font-mono ${className}`}
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code ${value}`}
      style={{ width: `${size}px`, height: `${size}px` }}
      className={`object-contain rounded shrink-0 border border-slate-200/80 bg-white ${className}`}
    />
  );
}

/**
 * Generates an authentic scannable Code128 SVG barcode
 */
export function BarcodeGraphic({
  value,
  height = 24,
  displayValue = true,
}: {
  value: string;
  height?: number;
  displayValue?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format: 'CODE128',
          height: height,
          displayValue: displayValue,
          fontSize: 9,
          font: 'monospace',
          textMargin: 2,
          margin: 0,
          background: 'transparent',
          lineColor: '#0f172a',
        });
      } catch {
        try {
          JsBarcode(svgRef.current, value.replace(/[^A-Za-z0-9]/g, ''), {
            height: height,
            displayValue: displayValue,
            fontSize: 9,
            margin: 0,
          });
        } catch {
          // ignore fallback
        }
      }
    }
  }, [value, height, displayValue]);

  return <svg ref={svgRef} className="max-w-full overflow-visible" />;
}

interface PrintLabelModalProps {
  books: Buku[];
  settings: SchoolSettings;
  onClose: () => void;
}

export const PrintLabelModal: React.FC<PrintLabelModalProps> = ({
  books,
  settings,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 no-print">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Cetak Label Punggung Buku & Barcode (Standar DDC)
            </h3>
            <p className="text-xs text-slate-500">
              Menampilkan {books.length} label buku siap cetak pada kertas stiker.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Label</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1" id="print-area">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {books.map((b) => {
              const call = getCallNumber(b);
              return (
                <div
                  key={b.id}
                  className="border-2 border-slate-800 rounded-lg overflow-hidden bg-white break-inside-avoid"
                >
                  <div className="bg-slate-900 text-white text-center py-1.5 px-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {settings.logoUrl && (
                        <div className="w-6 h-6 rounded bg-white p-0.5 flex items-center justify-center shrink-0 overflow-hidden border border-slate-600/30">
                          <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                        </div>
                      )}
                      <div className="text-[11px] font-bold tracking-wider uppercase">
                        PERPUSTAKAAN {settings.schoolName}
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-300 font-mono tabular-nums">
                      NPP: {settings.npp}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 divide-x-2 divide-slate-800">
                    {/* Nomor Panggil Punggung Buku */}
                    <div className="col-span-1 flex flex-col items-center justify-center p-3 bg-slate-50 text-center">
                      <span className="text-[9px] text-slate-500 uppercase font-semibold mb-1">
                        No. Panggil
                      </span>
                      <div className="font-mono font-bold text-base text-slate-900 leading-tight tabular-nums">
                        {call.ddc}
                      </div>
                      <div className="font-mono font-bold text-base text-slate-900 leading-tight">
                        {call.authorCode}
                      </div>
                      <div className="font-mono font-semibold text-sm text-slate-800 leading-tight">
                        {call.titleCode}
                      </div>
                      <div className="mt-1.5 text-[10px] font-mono text-slate-600">
                        {b.rak}
                      </div>
                    </div>

                    {/* Detail Bibliografi & Barcode */}
                    <div className="col-span-2 p-3 flex flex-col justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                          {b.judul}
                        </div>
                        <div className="text-[10px] text-slate-600 mt-0.5 truncate">
                          {b.penulis} · {b.penerbit} ({b.tahun})
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          ISBN: {b.isbn || '-'}
                        </div>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-200 flex justify-center">
                        <BarcodeGraphic value={b.id} height={28} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface PrintMemberCardModalProps {
  members: Anggota[];
  settings: SchoolSettings;
  onClose: () => void;
}

export const PrintMemberCardModal: React.FC<PrintMemberCardModalProps> = ({
  members,
  settings,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 no-print">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Cetak Kartu Anggota Perpustakaan ({members.length} Kartu)
            </h3>
            <p className="text-xs text-slate-500">
              Standar Kartu Anggota Perpustakaan Sekolah Dasar dilengkapi Barcode & Pengesahan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Kartu</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1" id="print-area">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {members.map((m) => (
              <div
                key={m.id}
                className="border-2 border-slate-800 rounded-xl overflow-hidden bg-white break-inside-avoid shadow-sm"
              >
                {/* Header Kartu */}
                <div className="bg-emerald-700 text-white px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {settings.logoUrl && (
                      <div className="w-9 h-9 flex items-center justify-center shrink-0 bg-transparent">
                        <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain bg-transparent" />
                      </div>
                    )}
                    <div>
                      <div className="text-[9px] font-medium uppercase tracking-wider text-emerald-100">
                        KARTU ANGGOTA PERPUSTAKAAN
                      </div>
                      <div className="text-sm font-extrabold tracking-tight uppercase">
                        {settings.schoolName}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[10px] tabular-nums bg-emerald-800/80 px-2 py-1 rounded">
                    <div>NPSN: {settings.npsn}</div>
                    <div>{m.id}</div>
                  </div>
                </div>

                {/* Isi Kartu */}
                <div className="p-4 grid grid-cols-3 gap-3 items-center">
                  <div className="col-span-2 space-y-1.5 text-xs">
                    <div className="grid grid-cols-3">
                      <span className="text-slate-500">Nama</span>
                      <span className="col-span-2 font-bold text-slate-900">
                        : {m.nama}
                      </span>
                    </div>
                    <div className="grid grid-cols-3">
                      <span className="text-slate-500">NISN / NIP</span>
                      <span className="col-span-2 font-mono text-slate-800 tabular-nums">
                        : {m.nisnNip || '-'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3">
                      <span className="text-slate-500">Kelas/Jbt</span>
                      <span className="col-span-2 font-semibold text-slate-800">
                        : {m.kelas} ({m.jenis})
                      </span>
                    </div>
                    <div className="grid grid-cols-3">
                      <span className="text-slate-500">Terdaftar</span>
                      <span className="col-span-2 font-mono text-slate-700 tabular-nums">
                        : {m.tglDaftar}
                      </span>
                    </div>
                  </div>

                  {/* Kotak Foto 2x3 & Status */}
                  <div className="col-span-1 flex flex-col items-center justify-center">
                    <div className="w-16 h-20 border border-dashed border-slate-400 rounded flex flex-col items-center justify-center bg-slate-50 text-[9px] text-slate-400 text-center p-1">
                      <span>PAS FOTO</span>
                      <span>2 x 3</span>
                    </div>
                  </div>
                </div>

                {/* Footer Barcode, QR Code & Tanda Tangan */}
                <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <QRCodeGraphic value={m.id} size={44} />
                    <div className="flex flex-col">
                      <BarcodeGraphic value={m.id} height={20} />
                    </div>
                  </div>
                  <div className="text-right text-[9px] text-slate-700 leading-tight shrink-0">
                    <div>{m.tglDaftar}</div>
                    <div className="font-semibold mb-2">Kepala Perpustakaan</div>
                    <div className="font-bold underline text-slate-900">
                      {settings.kepalaPerpus}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface PrintReceiptModalProps {
  transaction: Peminjaman;
  anggota?: Anggota;
  buku?: Buku;
  settings: SchoolSettings;
  onClose: () => void;
}

export const PrintReceiptModal: React.FC<PrintReceiptModalProps> = ({
  transaction,
  anggota,
  buku,
  settings,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 no-print">
          <h3 className="text-sm font-bold text-slate-900">
            Bukti Transaksi Sirkulasi
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Bukti</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4 text-xs" id="print-area">
          <div className="text-center border-b border-dashed border-slate-300 pb-3 flex flex-col items-center">
            {settings.logoUrl && (
              <div className="w-14 h-14 rounded-xl bg-white p-1 flex items-center justify-center border border-slate-200 shadow-xs mb-1.5 overflow-hidden">
                <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain" />
              </div>
            )}
            <div className="font-bold text-sm text-slate-900 uppercase">
              PERPUSTAKAAN {settings.schoolName}
            </div>
            <div className="text-[11px] text-slate-500">{settings.schoolAddress}</div>
            <div className="font-mono text-[10px] text-slate-500 mt-0.5 tabular-nums">
              BUKTI SIRKULASI PEMINJAMAN / PENGEMBALIAN
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">No. Transaksi</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {transaction.id}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Anggota</span>
              <span className="font-semibold text-slate-900">
                {anggota ? `${anggota.nama} (${anggota.kelas})` : transaction.anggotaId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Kode & Judul Buku</span>
              <span className="font-semibold text-slate-900 text-right max-w-[200px]">
                [{transaction.bukuId}] {buku ? buku.judul : '-'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tanggal Pinjam</span>
              <span className="font-mono text-slate-800 tabular-nums">
                {transaction.tglPinjam}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Batas Pengembalian</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {transaction.tglTempo}
              </span>
            </div>
            {transaction.tglKembali && (
              <div className="flex justify-between">
                <span className="text-slate-500">Tanggal Dikembalikan</span>
                <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                  {transaction.tglKembali}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Status Sirkulasi</span>
              <span className="font-bold text-slate-900">
                {transaction.status}
                {transaction.perpanjanganCount > 0
                  ? ` (Diperpanjang ${transaction.perpanjanganCount}x)`
                  : ''}
              </span>
            </div>
            {typeof transaction.denda === 'number' && transaction.denda > 0 && (
              <div className="flex justify-between pt-2 border-t border-slate-100">
                <span className="text-slate-500">
                  Denda ({transaction.hariTerlambat} hari)
                </span>
                <span className="font-mono font-bold text-rose-600 tabular-nums">
                  Rp {transaction.denda.toLocaleString('id-ID')} ({transaction.statusDenda})
                </span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-dashed border-slate-300 flex items-center justify-between">
            <BarcodeGraphic value={transaction.id} height={24} />
            <div className="text-right">
              <div className="text-[10px] text-slate-500">Petugas Layanan,</div>
              <div className="font-bold text-slate-900 mt-4">
                {transaction.petugas}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
