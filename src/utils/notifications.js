import { diffDaysFromToday, formatTanggal, isLpjDueSoon, isLpjOverdue } from './format.js'

// Deteksi tanggal bentrok pada agenda bersama (>= 2 agenda pada tanggal yang sama)
export function findAgendaConflicts(agendas) {
  const byDate = {}
  for (const ag of agendas) {
    if (!byDate[ag.tanggal]) byDate[ag.tanggal] = []
    byDate[ag.tanggal].push(ag)
  }
  const conflicts = {}
  for (const [tanggal, list] of Object.entries(byDate)) {
    if (list.length >= 2) {
      conflicts[tanggal] = list
    }
  }
  return conflicts
}

// Ambil proposal versi terbaru per proker
export function getLatestProposalsByProker(proposals) {
  const map = {}
  for (const prp of proposals) {
    const existing = map[prp.id_proker]
    const vNum = parseInt(String(prp.versi).replace(/\D/g, ''), 10) || 1
    if (!existing) {
      map[prp.id_proker] = { ...prp, _vNum: vNum }
    } else if (vNum > existing._vNum || (vNum === existing._vNum && prp.tgl_ajuan >= existing.tgl_ajuan)) {
      map[prp.id_proker] = { ...prp, _vNum: vNum }
    }
  }
  return map
}

// Generator otomatis notifikasi dari state aplikasi
export function buildNotifications({ departemen, programKerja, proposals, lpjs, agendas, aspirasi }) {
  const deptMap = Object.fromEntries(departemen.map((d) => [d.id_departemen, d]))
  const prokerMap = Object.fromEntries(programKerja.map((p) => [p.id_proker, p]))
  const list = []

  // 1. LPJ terlambat & mendekati tenggat
  for (const lpj of lpjs) {
    const proker = prokerMap[lpj.id_proker]
    if (!proker) continue
    const dept = deptMap[proker.id_departemen]
    if (isLpjOverdue(lpj)) {
      const daysLate = Math.abs(diffDaysFromToday(lpj.tenggat))
      list.push({
        id: `notif-lpj-late-${lpj.id_lpj}`,
        jenis: 'LPJ Terlambat',
        level: 'danger',
        judul: `LPJ ${dept?.singkatan || ''} melewati tenggat (${daysLate} hari)`,
        deskripsi: `${proker.nama} — tenggat ${formatTanggal(lpj.tenggat)}, status saat ini: ${lpj.status}.`,
        targetRoute: '/lpj',
        id_departemen: proker.id_departemen,
        id_proker: proker.id_proker,
        tanggal: lpj.tenggat,
      })
    } else if (isLpjDueSoon(lpj, 7)) {
      const daysLeft = diffDaysFromToday(lpj.tenggat)
      list.push({
        id: `notif-lpj-soon-${lpj.id_lpj}`,
        jenis: 'Tenggat LPJ',
        level: 'warning',
        judul: `LPJ ${dept?.singkatan || ''} jatuh tempo ${daysLeft === 0 ? 'hari ini' : `${daysLeft} hari lagi`}`,
        deskripsi: `${proker.nama} — tenggat ${formatTanggal(lpj.tenggat)} (${lpj.status}).`,
        targetRoute: '/lpj',
        id_departemen: proker.id_departemen,
        id_proker: proker.id_proker,
        tanggal: lpj.tenggat,
      })
    }
  }

  // 2. Proposal perlu revisi (ambil versi terbaru per proker)
  const latestProps = getLatestProposalsByProker(proposals)
  for (const prp of Object.values(latestProps)) {
    if (prp.status === 'Perlu Revisi') {
      const proker = prokerMap[prp.id_proker]
      const dept = proker ? deptMap[proker.id_departemen] : null
      list.push({
        id: `notif-prop-rev-${prp.id_proposal}`,
        jenis: 'Proposal Revisi',
        level: 'warning',
        judul: `Proposal ${proker?.nama || prp.id_proker} perlu revisi`,
        deskripsi: `Versi ${prp.versi} (${dept?.singkatan || '-'}) diajukan ${formatTanggal(prp.tgl_ajuan)}. Segera perbarui dokumen.`,
        targetRoute: '/proposal',
        id_departemen: proker?.id_departemen || null,
        id_proker: prp.id_proker,
        tanggal: prp.tgl_ajuan,
      })
    }
  }

  // 3. Agenda bentrok
  const conflicts = findAgendaConflicts(agendas)
  for (const [tanggal, items] of Object.entries(conflicts)) {
    const names = items.map((ag) => prokerMap[ag.id_proker]?.nama || ag.id_proker).join(' & ')
    list.push({
      id: `notif-agenda-conflict-${tanggal}`,
      jenis: 'Agenda Bentrok',
      level: 'danger',
      judul: `Jadwal bentrok pada ${formatTanggal(tanggal)}`,
      deskripsi: `${items.length} kegiatan dijadwalkan di tanggal yang sama: ${names}.`,
      targetRoute: '/agenda',
      id_departemen: null,
      id_proker: items[0]?.id_proker || null,
      tanggal,
    })
  }

  // 4. Aspirasi baru belum ditugaskan/ditindaklanjuti
  for (const asp of aspirasi) {
    if (asp.status === 'Masuk') {
      const dept = deptMap[asp.id_departemen]
      list.push({
        id: `notif-asp-new-${asp.id_aspirasi}`,
        jenis: 'Aspirasi Baru',
        level: 'info',
        judul: `Aspirasi baru belum ditugaskan (${asp.kategori})`,
        deskripsi: `"${asp.isi.slice(0, 75)}${asp.isi.length > 75 ? '...' : ''}" — tujuan awal: ${dept?.singkatan || '-'}.`,
        targetRoute: '/aspirasi',
        id_departemen: asp.id_departemen,
        id_proker: null,
        tanggal: asp.tgl_masuk,
      })
    }
  }

  const order = { danger: 0, warning: 1, info: 2 }
  return list.sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9))
}
