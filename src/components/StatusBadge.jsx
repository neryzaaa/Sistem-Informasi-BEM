const STYLE_MAP = {
  // Status Program Kerja
  'Belum Mulai': 'bg-slate-100 text-slate-700 ring-slate-200',
  Berjalan: 'bg-blue-50 text-blue-700 ring-blue-200',
  Tertunda: 'bg-amber-50 text-amber-800 ring-amber-200',
  Selesai: 'bg-emerald-50 text-emerald-700 ring-emerald-200',

  // Status Proposal
  Penyusunan: 'bg-slate-100 text-slate-700 ring-slate-200',
  Diperiksa: 'bg-amber-50 text-amber-800 ring-amber-300',
  'Perlu Revisi': 'bg-rose-50 text-rose-700 ring-rose-200',
  Disetujui: 'bg-emerald-50 text-emerald-700 ring-emerald-200',

  // Status LPJ
  'Belum Disusun': 'bg-slate-100 text-slate-600 ring-slate-200',
  'Disusun Sekdep': 'bg-sky-50 text-sky-700 ring-sky-200',
  'Diperiksa Sekum': 'bg-amber-50 text-amber-800 ring-amber-300',
  'Dikirim ke Senat': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'Diteruskan ke BIMA': 'bg-purple-50 text-purple-700 ring-purple-200',

  // Status Aspirasi
  Masuk: 'bg-slate-100 text-slate-700 ring-slate-200',
  Ditugaskan: 'bg-blue-50 text-blue-700 ring-blue-200',
  Diproses: 'bg-amber-50 text-amber-800 ring-amber-300',

  // Peringatan khusus
  Terlambat: 'bg-red-600 text-white ring-red-700',
  Bentrok: 'bg-red-100 text-red-700 ring-red-200',
}

export default function StatusBadge({ status, className = '' }) {
  const style = STYLE_MAP[status] || 'bg-slate-100 text-slate-700 ring-slate-200'
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style} ${className}`}
    >
      {status}
    </span>
  )
}
