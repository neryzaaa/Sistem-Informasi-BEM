import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, BellRing, CalendarX, Clock, MessageSquareWarning } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { departmentColorMap } from '../data/departemen'
import { formatRupiahShort, formatTanggal, isLpjDueSoon, isLpjOverdue } from '../utils/format'
import { findAgendaConflicts, getLatestProposalsByProker } from '../utils/notifications'
import { canViewProker } from '../utils/rbac'

export default function DashboardPage() {
  const {
    roleId,
    roleConfig,
    departemen,
    programKerja,
    proposals,
    anggaran,
    lpjs,
    agendas,
    aspirasi,
    notifications,
    prokerMap,
  } = useApp()

  // Filter cakupan proker sesuai peran (Staf/PIC hanya lihat prokernya sendiri, Kadep/Sekdep dept sendiri)
  const visibleProker = programKerja.filter((p) => canViewProker(roleId, p))
  const visibleProkerIds = new Set(visibleProker.map((p) => p.id_proker))

  const countBerjalan = visibleProker.filter((p) => p.status === 'Berjalan').length
  const countTertunda = visibleProker.filter((p) => p.status === 'Tertunda').length
  const countBelumMulai = visibleProker.filter((p) => p.status === 'Belum Mulai').length

  const latestProposals = getLatestProposalsByProker(proposals)
  const proposalDiproses = Object.values(latestProposals).filter(
    (prp) =>
      visibleProkerIds.has(prp.id_proker) &&
      (prp.status === 'Penyusunan' || prp.status === 'Diperiksa' || prp.status === 'Perlu Revisi'),
  ).length

  const visibleAnggaran = anggaran.filter((a) => visibleProkerIds.has(a.id_proker))
  const totalRencana = visibleAnggaran.reduce((sum, a) => sum + Number(a.jumlah_rencana || 0), 0)
  const totalRealisasi = visibleAnggaran.reduce((sum, a) => sum + Number(a.jumlah_realisasi || 0), 0)
  const sisaAnggaran = totalRencana - totalRealisasi
  const serapanPersen = totalRencana > 0 ? Math.round((totalRealisasi / totalRencana) * 100) : 0

  const visibleLpjs = lpjs.filter((l) => visibleProkerIds.has(l.id_proker))
  const lpjMendesak = visibleLpjs.filter((l) => isLpjOverdue(l) || isLpjDueSoon(l, 7)).length
  const lpjTerlambat = visibleLpjs.filter((l) => isLpjOverdue(l)).length

  const aspirasiBelum = aspirasi.filter(
    (a) =>
      a.status !== 'Selesai' &&
      (roleId === 'BPI' || roleId === 'Sekum' || a.id_departemen === roleConfig.deptId || !roleConfig.deptId),
  ).length

  const conflictsCount = Object.keys(findAgendaConflicts(agendas)).length

  // Rata-rata progres per departemen
  const deptProgress = departemen.map((dept) => {
    const deptProkers = programKerja.filter((p) => p.id_departemen === dept.id_departemen)
    const avg =
      deptProkers.length > 0
        ? Math.round(deptProkers.reduce((sum, p) => sum + Number(p.progres || 0), 0) / deptProkers.length)
        : 0
    return {
      ...dept,
      avg,
      count: deptProkers.length,
      color: departmentColorMap[dept.id_departemen]?.bar || '#1d4e89',
      isHighlighted: roleConfig.deptId === dept.id_departemen,
    }
  })

  // Kartu ringkasan mengikuti tata letak wireframe 1 (aksen garis kiri warna-warni)
  const summaryCards = [
    {
      label: 'Proker berjalan',
      value: countBerjalan,
      sub: `dari ${visibleProker.length} proker`,
      border: 'border-l-emerald-500',
      valueClass: 'text-slate-900',
      to: '/proker',
    },
    {
      label: 'Proker tertunda',
      value: countTertunda,
      sub: 'perlu perhatian',
      border: 'border-l-amber-500',
      valueClass: 'text-amber-700',
      to: '/proker',
    },
    {
      label: 'Belum mulai',
      value: countBelumMulai,
      sub: 'tahap persiapan',
      border: 'border-l-slate-400',
      valueClass: 'text-slate-700',
      to: '/proker',
    },
    {
      label: 'Proposal diproses',
      value: proposalDiproses,
      sub: 'belum disetujui',
      border: 'border-l-yellow-400',
      valueClass: 'text-slate-900',
      to: '/proposal',
    },
    {
      label: roleId === 'Staf/PIC' || roleId === 'Sekdep' || roleId === 'Sekum' ? 'Serapan anggaran*' : 'Sisa anggaran',
      value:
        roleId === 'Staf/PIC' || roleId === 'Sekdep' || roleId === 'Sekum'
          ? 'Terbatas'
          : formatRupiahShort(sisaAnggaran),
      sub:
        roleId === 'Staf/PIC' || roleId === 'Sekdep' || roleId === 'Sekum'
          ? 'khusus BPI/Bendahara/Kadep'
          : `Serapan ${serapanPersen}%`,
      border: 'border-l-[#1d4e89]',
      valueClass: 'text-[#0f2942]',
      to: '/anggaran',
    },
    {
      label: 'LPJ hampir tenggat',
      value: roleId === 'Staf/PIC' ? '-' : lpjMendesak,
      sub: roleId === 'Staf/PIC' ? 'bukan akses PIC' : `${lpjTerlambat} terlambat`,
      border: 'border-l-red-600',
      valueClass: lpjMendesak > 0 && roleId !== 'Staf/PIC' ? 'text-red-600' : 'text-slate-900',
      to: '/lpj',
    },
  ]

  const heading =
    roleId === 'BPI' ? 'Ringkasan untuk BPI' : `Ringkasan untuk ${roleConfig.label} (${roleConfig.jabatan})`

  return (
    <div className="space-y-6">
      {/* Header halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#0f2942] sm:text-2xl">{heading}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau progres program kerja, status proposal, serapan anggaran, tenggat LPJ, serta aspirasi mahasiswa dalam satu tampilan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/aspirasi"
            className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
          >
            <MessageSquareWarning className="h-4 w-4 text-amber-600" />
            <span>{aspirasiBelum} Aspirasi belum selesai</span>
          </Link>
          {conflictsCount > 0 && (
            <Link
              to="/agenda"
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              <CalendarX className="h-4 w-4" />
              <span>{conflictsCount} Jadwal bentrok</span>
            </Link>
          )}
        </div>
      </div>

      {/* 6 Kartu Ringkasan (mengikuti wireframe Dashboard BPI) */}
      <section aria-label="Kartu ringkasan" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {summaryCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className={`group rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${card.border}`}
          >
            <p className="text-xs font-semibold text-slate-500">{card.label}</p>
            <p className={`mt-2 text-2xl font-extrabold tracking-tight ${card.valueClass}`}>{card.value}</p>
            <p className="mt-1 text-[11px] font-medium text-slate-400 group-hover:text-[#1d4e89]">{card.sub}</p>
          </Link>
        ))}
      </section>

      {/* 2 Kolom Bawah: Progres per Departemen & Pengingat dan Peringatan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kiri: Grafik bar horizontal progres per departemen */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0f2942]">Progres per departemen</h2>
              <p className="text-xs text-slate-500">Rata-rata persentase penyelesaian program kerja aktif</p>
            </div>
            <Link
              to="/proker"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4e89] hover:underline"
            >
              Detail proker <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {deptProgress.map((dept) => (
              <div
                key={dept.id_departemen}
                className={`rounded-lg px-2 py-1 transition ${
                  dept.isHighlighted ? 'bg-amber-50/70 ring-1 ring-amber-200' : ''
                }`}
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-16 font-extrabold text-[#0f2942]">{dept.singkatan}</span>
                    <span className="hidden text-slate-500 sm:inline">{dept.nama}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">{dept.count} proker</span>
                    <span className="w-10 text-right font-bold text-slate-800">{dept.avg}%</span>
                  </div>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${dept.avg}%`, backgroundColor: dept.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Kanan: Pengingat dan peringatan (sesuai wireframe 1) */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-amber-100 p-1.5 text-amber-700">
                <BellRing className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0f2942]">Pengingat dan peringatan</h2>
                <p className="text-xs text-slate-500">{notifications.length} item perlu perhatian</p>
              </div>
            </div>
            <Link to="/notifikasi" className="text-xs font-semibold text-[#1d4e89] hover:underline">
              Semua
            </Link>
          </div>

          <div className="flex-1 space-y-2.5">
            {notifications.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Semua tenggat dan agenda terpantau aman untuk peran ini.
              </div>
            ) : (
              notifications.slice(0, 6).map((item) => {
                const iconClass =
                  item.level === 'danger'
                    ? 'bg-red-100 text-red-700'
                    : item.level === 'warning'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-blue-100 text-blue-700'
                const borderClass =
                  item.level === 'danger'
                    ? 'border-red-100 hover:border-red-200 hover:bg-red-50/40'
                    : item.level === 'warning'
                      ? 'border-amber-100 hover:border-amber-200 hover:bg-amber-50/40'
                      : 'border-blue-100 hover:border-blue-200 hover:bg-blue-50/40'

                return (
                  <Link
                    key={item.id}
                    to={item.targetRoute}
                    className={`flex items-start gap-3 rounded-lg border p-3 transition ${borderClass}`}
                  >
                    <span className={`mt-0.5 shrink-0 rounded-md p-1.5 ${iconClass}`}>
                      {item.jenis === 'Agenda Bentrok' ? (
                        <CalendarX className="h-3.5 w-3.5" />
                      ) : item.level === 'danger' || item.jenis === 'Tenggat LPJ' ? (
                        <Clock className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900">{item.judul}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">{item.deskripsi}</p>
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </section>
      </div>

      {/* Ringkasan Cepat Agenda Terdekat */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0f2942]">Agenda Kegiatan Terdekat</h2>
          <Link to="/agenda" className="text-xs font-semibold text-[#1d4e89] hover:underline">
            Buka kalender bersama →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {agendas
            .filter((a) => a.tanggal >= '2026-12-20')
            .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
            .slice(0, 3)
            .map((ag) => {
              const conflicts = findAgendaConflicts(agendas)
              const isConflict = Boolean(conflicts[ag.tanggal])
              return (
                <div
                  key={ag.id_agenda}
                  className={`rounded-lg border p-3 ${
                    isConflict ? 'border-red-300 bg-red-50/60' : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1d4e89]">{formatTanggal(ag.tanggal)}</span>
                    {isConflict && (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Bentrok
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-slate-900">
                    {prokerMap[ag.id_proker]?.nama || ag.id_proker}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{ag.lokasi}</p>
                </div>
              )
            })}
        </div>
      </section>
    </div>
  )
}
