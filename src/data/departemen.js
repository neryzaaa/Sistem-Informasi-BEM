// Tabel: DEPARTEMEN(id_departemen, nama, singkatan)
export const initialDepartemen = [
  { id_departemen: 'DEPT-01', nama: 'Sumber Daya Mahasiswa', singkatan: 'SDM' },
  { id_departemen: 'DEPT-02', nama: 'Pendidikan, Penelitian, dan Pengembangan', singkatan: 'PPP' },
  { id_departemen: 'DEPT-03', nama: 'Komunikasi dan Informasi', singkatan: 'KOMINFO' },
  { id_departemen: 'DEPT-04', nama: 'Pengembangan Minat dan Bakat', singkatan: 'PEMIKAT' },
  { id_departemen: 'DEPT-05', nama: 'Kesejahteraan Masyarakat', singkatan: 'KESMA' },
  { id_departemen: 'DEPT-06', nama: 'Kajian, Aksi, dan Strategi', singkatan: 'KASTRAT' },
  { id_departemen: 'DEPT-07', nama: 'Kewirausahaan', singkatan: 'KWU' },
]

export const departmentColorMap = {
  'DEPT-01': { bg: 'bg-blue-100', text: 'text-blue-800', bar: '#1d4e89', dot: 'bg-blue-600' },
  'DEPT-02': { bg: 'bg-indigo-100', text: 'text-indigo-800', bar: '#4338ca', dot: 'bg-indigo-600' },
  'DEPT-03': { bg: 'bg-cyan-100', text: 'text-cyan-800', bar: '#0e7490', dot: 'bg-cyan-600' },
  'DEPT-04': { bg: 'bg-amber-100', text: 'text-amber-800', bar: '#d97706', dot: 'bg-amber-500' },
  'DEPT-05': { bg: 'bg-emerald-100', text: 'text-emerald-800', bar: '#059669', dot: 'bg-emerald-600' },
  'DEPT-06': { bg: 'bg-rose-100', text: 'text-rose-800', bar: '#be123c', dot: 'bg-rose-600' },
  'DEPT-07': { bg: 'bg-purple-100', text: 'text-purple-800', bar: '#7e22ce', dot: 'bg-purple-600' },
}
