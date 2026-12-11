import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { Buku, Kunjungan, Peminjaman } from '../types/library';

interface DashboardChartsProps {
  peminjamanList: Peminjaman[];
  kunjunganList: Kunjungan[];
  bukuList: Buku[];
}

const MONTHS_ID = [
  { key: '01', short: 'Jan', full: 'Januari' },
  { key: '02', short: 'Feb', full: 'Februari' },
  { key: '03', short: 'Mar', full: 'Maret' },
  { key: '04', short: 'Apr', full: 'April' },
  { key: '05', short: 'Mei', full: 'Mei' },
  { key: '06', short: 'Jun', full: 'Juni' },
  { key: '07', short: 'Jul', full: 'Juli' },
  { key: '08', short: 'Agu', full: 'Agustus' },
  { key: '09', short: 'Sep', full: 'September' },
  { key: '10', short: 'Okt', full: 'Oktober' },
  { key: '11', short: 'Nov', full: 'November' },
  { key: '12', short: 'Des', full: 'Desember' },
];

// Historical baseline for Semester Ganjil & Genap 2026 so charts show meaningful school trends
// while dynamically adding real transactions from localStorage on top.
const BASELINE_LOANS_2026: Record<
  string,
  { pinjam: number; kembali: number; terlambat: number }
> = {
  '2026-05': { pinjam: 18, kembali: 17, terlambat: 1 },
  '2026-06': { pinjam: 12, kembali: 12, terlambat: 0 },
  '2026-07': { pinjam: 24, kembali: 22, terlambat: 2 },
  '2026-08': { pinjam: 31, kembali: 29, terlambat: 2 },
  '2026-09': { pinjam: 27, kembali: 25, terlambat: 1 },
  '2026-10': { pinjam: 14, kembali: 11, terlambat: 1 },
};

const BASELINE_VISITS_2026: Record<
  string,
  { siswa: number; guru: number }
> = {
  '2026-05': { siswa: 42, guru: 8 },
  '2026-06': { siswa: 28, guru: 5 },
  '2026-07': { siswa: 54, guru: 11 },
  '2026-08': { siswa: 68, guru: 14 },
  '2026-09': { siswa: 61, guru: 12 },
  '2026-10': { siswa: 35, guru: 7 },
};

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  peminjamanList,
  kunjunganList,
  bukuList,
}) => {
  const [visitViewMode, setVisitViewMode] = useState<'bulanan' | 'harian'>(
    'bulanan'
  );
  const [loanRangeMode, setLoanRangeMode] = useState<'6bulan' | 'aktual'>(
    '6bulan'
  );

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // 1. Statistik Peminjaman Bulanan
  const monthlyLoanData = useMemo(() => {
    const targetMonths = ['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'];

    return targetMonths.map((ym) => {
      const [, mKey] = ym.split('-');
      const monthInfo = MONTHS_ID.find((m) => m.key === mKey) || {
        short: ym,
        full: ym,
      };

      const actualLoansInMonth = peminjamanList.filter((p) =>
        p.tglPinjam.startsWith(ym)
      );
      const actualReturnedInMonth = actualLoansInMonth.filter(
        (p) => p.status === 'Kembali'
      );
      const actualOverdueInMonth = actualLoansInMonth.filter(
        (p) =>
          (p.status === 'Dipinjam' && p.tglTempo < todayStr) ||
          (p.hariTerlambat && p.hariTerlambat > 0)
      );

      const base =
        loanRangeMode === '6bulan'
          ? BASELINE_LOANS_2026[ym] || { pinjam: 0, kembali: 0, terlambat: 0 }
          : { pinjam: 0, kembali: 0, terlambat: 0 };

      return {
        bulan: `${monthInfo.short} '26`,
        bulanLengkap: `${monthInfo.full} 2026`,
        Dipinjam: base.pinjam + actualLoansInMonth.length,
        Dikembalikan: base.kembali + actualReturnedInMonth.length,
        Terlambat: base.terlambat + actualOverdueInMonth.length,
      };
    });
  }, [peminjamanList, loanRangeMode, todayStr]);

  // 2. Tren Kunjungan Perpustakaan (Bulanan vs 7 Hari Terakhir)
  const visitTrendData = useMemo(() => {
    if (visitViewMode === 'bulanan') {
      const targetMonths = [
        '2026-05',
        '2026-06',
        '2026-07',
        '2026-08',
        '2026-09',
        '2026-10',
      ];
      return targetMonths.map((ym) => {
        const [, mKey] = ym.split('-');
        const monthInfo = MONTHS_ID.find((m) => m.key === mKey) || {
          short: ym,
          full: ym,
        };

        const visitsInMonth = kunjunganList.filter((k) =>
          k.tanggal.startsWith(ym)
        );
        const siswaCount = visitsInMonth.filter(
          (k) => k.jenis !== 'Guru'
        ).length;
        const guruCount = visitsInMonth.filter((k) => k.jenis === 'Guru').length;

        const base =
          loanRangeMode === '6bulan'
            ? BASELINE_VISITS_2026[ym] || { siswa: 0, guru: 0 }
            : { siswa: 0, guru: 0 };

        const totalSiswa = base.siswa + siswaCount;
        const totalGuru = base.guru + guruCount;

        return {
          label: `${monthInfo.short} '26`,
          periode: `${monthInfo.full} 2026`,
          Siswa: totalSiswa,
          'Guru & Staf': totalGuru,
          Total: totalSiswa + totalGuru,
        };
      });
    } else {
      // Harian: 7 hari terakhir hingga hari ini (atau tanggal terbaru di kunjungan)
      const days: {
        label: string;
        periode: string;
        Siswa: number;
        'Guru & Staf': number;
        Total: number;
      }[] = [];

      const baseDate = new Date('2026-10-11T12:00:00');
      const fallbackDaily = [
        { s: 8, g: 2 },
        { s: 12, g: 3 },
        { s: 10, g: 1 },
        { s: 15, g: 4 },
        { s: 9, g: 2 },
        { s: 6, g: 1 },
        { s: 4, g: 1 },
      ];

      for (let i = 6; i >= 0; i--) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayLabel = d.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
        });

        const visitsOnDate = kunjunganList.filter((k) =>
          k.tanggal.startsWith(dateStr)
        );
        const actualSiswa = visitsOnDate.filter(
          (k) => k.jenis !== 'Guru'
        ).length;
        const actualGuru = visitsOnDate.filter(
          (k) => k.jenis === 'Guru'
        ).length;

        const base =
          loanRangeMode === '6bulan'
            ? fallbackDaily[6 - i]
            : { s: 0, g: 0 };

        const totalSiswa = base.s + actualSiswa;
        const totalGuru = base.g + actualGuru;

        days.push({
          label: dayLabel,
          periode: dateStr,
          Siswa: totalSiswa,
          'Guru & Staf': totalGuru,
          Total: totalSiswa + totalGuru,
        });
      }
      return days;
    }
  }, [kunjunganList, visitViewMode, loanRangeMode]);

  // Summary totals for the active chart view
  const totalPinjamSemester = useMemo(
    () => monthlyLoanData.reduce((acc, item) => acc + item.Dipinjam, 0),
    [monthlyLoanData]
  );
  const totalKunjunganPeriode = useMemo(
    () => visitTrendData.reduce((acc, item) => acc + item.Total, 0),
    [visitTrendData]
  );

  // Category distribution for quick insight footer
  const topCategory = useMemo(() => {
    if (bukuList.length === 0) return '-';
    const counts: Record<string, number> = {};
    bukuList.forEach((b) => {
      counts[b.kategori] = (counts[b.kategori] || 0) + Number(b.totalEksemplar || b.stok);
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0] ? `${sorted[0][0]} (${sorted[0][1]} Eks)` : '-';
  }, [bukuList]);

  return (
    <div className="space-y-4">
      {/* Toolbar Pengaturan Mode Data Visualisasi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-5 py-3.5 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-4 h-4 text-emerald-600 shrink-0" />
          <div>
            <span className="text-xs font-bold text-slate-900">
              Analitik Sirkulasi & Tren Kunjungan Perpustakaan
            </span>
            <span className="hidden md:inline text-xs text-slate-400 mx-2">·</span>
            <span className="hidden md:inline text-xs text-slate-500">
              Koleksi Terbanyak: <strong className="text-slate-700">{topCategory}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            onClick={() => setLoanRangeMode('6bulan')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              loanRangeMode === '6bulan'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kumulatif Semester (Mei–Okt)
          </button>
          <button
            onClick={() => setLoanRangeMode('aktual')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              loanRangeMode === 'aktual'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hanya Input Transaksi Baru
          </button>
        </div>
      </div>

      {/* 2-Column Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: Statistik Peminjaman Bulanan (BarChart) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-600" />
                <span>Statistik Peminjaman & Pengembalian Bulanan</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan jumlah buku dipinjam, kembali, dan terlambat per bulan.
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] text-slate-500">Total Pinjam</div>
              <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
                {totalPinjamSemester} Buku
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyLoanData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="bulan"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '10px',
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono)',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                />
                <Bar
                  dataKey="Dipinjam"
                  name="Buku Dipinjam"
                  fill="#059669"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="Dikembalikan"
                  name="Sudah Kembali"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="Terlambat"
                  name="Melewati Tempo"
                  fill="#E11D48"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Tren Kunjungan Perpustakaan (AreaChart) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <span>Tren Kunjungan Perpustakaan</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Grafik kehadiran siswa dan guru di ruang baca perpustakaan.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start">
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                <button
                  onClick={() => setVisitViewMode('bulanan')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                    visitViewMode === 'bulanan'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bulanan
                </button>
                <button
                  onClick={() => setVisitViewMode('harian')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                    visitViewMode === 'harian'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  7 Hari
                </button>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-500">Total Hadir</div>
                <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                  {totalKunjunganPeriode} Orang
                </div>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={visitTrendData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorSiswa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorGuru" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '10px',
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono)',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                />
                <Area
                  type="monotone"
                  dataKey="Siswa"
                  name="Kunjungan Siswa"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSiswa)"
                />
                <Area
                  type="monotone"
                  dataKey="Guru & Staf"
                  name="Kunjungan Guru & Kelas"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorGuru)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
