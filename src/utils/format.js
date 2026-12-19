// Tanggal acuan simulasi demo (sesuai hari ini: 20 Desember 2026)
export const DEMO_TODAY = '2026-12-20'

export function formatRupiah(value) {
  const num = Number(value) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatRupiahShort(value) {
  const num = Number(value) || 0
  if (Math.abs(num) >= 1_000_000) {
    const jt = num / 1_000_000
    return `Rp ${jt % 1 === 0 ? jt.toFixed(0) : jt.toFixed(1).replace('.', ',')} jt`
  }
  if (Math.abs(num) >= 1_000) {
    return `Rp ${Math.round(num / 1_000)} rb`
  }
  return formatRupiah(num)
}

const BULAN_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]

const BULAN_PANJANG_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export function formatTanggal(dateStr, long = false) {
  if (!dateStr) return '-'
  const parts = dateStr.split('-')
  if (parts.length !== 3) return dateStr
  const [y, m, d] = parts.map(Number)
  if (!y || !m || !d) return dateStr
  const namaBulan = long ? BULAN_PANJANG_ID[m - 1] : BULAN_ID[m - 1]
  return `${d} ${namaBulan} ${y}`
}

export function formatBulanTahun(year, monthIndex) {
  return `${BULAN_PANJANG_ID[monthIndex]} ${year}`
}

export function diffDaysFromToday(dateStr) {
  if (!dateStr) return null
  const today = new Date(`${DEMO_TODAY}T00:00:00`)
  const target = new Date(`${dateStr}T00:00:00`)
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

export function isLpjOverdue(lpj) {
  if (!lpj || lpj.status === 'Selesai') return false
  const diff = diffDaysFromToday(lpj.tenggat)
  return diff !== null && diff < 0
}

export function isLpjDueSoon(lpj, thresholdDays = 7) {
  if (!lpj || lpj.status === 'Selesai') return false
  const diff = diffDaysFromToday(lpj.tenggat)
  return diff !== null && diff >= 0 && diff <= thresholdDays
}
