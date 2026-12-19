import { useMemo, useState } from 'react'
import { AlertCircle, Check, Clock, RotateCcw, Send } from 'lucide-react'
import RestrictedNotice from '../components/RestrictedNotice'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { diffDaysFromToday, formatTanggal, isLpjDueSoon, isLpjOverdue } from '../utils/format'

const STEPS = [
  { key: 'Sekdep', label: 'Sekdep', desc: 'Penyusunan LPJ' },
  { key: 'Sekum', label: 'Sekum', desc: 'Pemeriksaan & Revisi' },
  { key: 'Senat', label: 'Senat', desc: 'Review Senat Mahasiswa' },
  { key: 'BIMA', label: 'BIMA', desc: 'Pengesahan Akhir' },
]

function getStepIndex(status) {
  switch (status) {
    case 'Belum Disusun':
      return -1
    case 'Disusun Sekdep':
    case 'Perlu Revisi':
      return 0
    case 'Diperiksa Sekum':
      return 1
    case 'Dikirim ke Senat':
      return 2
    case 'Diteruskan ke BIMA':
      return 3
    case 'Selesai':
      return 4
    default:
      return -1
  }
}

export default function LpjPage() {
  const {
    roleId,
    roleConfig,
    permissions,
    deptMap,
    pengurusMap,
    prokerMap,
    lpjs,
    lpjNotes,
    updateLpjStatus,
  } = useApp()

  const [filterStatus, setFilterStatus] = useState('ALL')

  const visibleLpjs = useMemo(() => {
    if (!permissions.canViewLpj) return []
    return lpjs.filter((l) => {
      const proker = prokerMap[l.id_proker]
      if (!proker) return false
      if (roleId === 'Kadep' || roleId === 'Sekdep') {
        if (proker.id_departemen !== roleConfig.deptId) return false
      }
      if (filterStatus === 'TERLAMBAT') return isLpjOverdue(l)
      if (filterStatus !== 'ALL' && l.status !== filterStatus) return false
      return true
    })
  }, [lpjs, permissions.canViewLpj, prokerMap, roleId, roleConfig, filterStatus])

  const totalTerlambat = visibleLpjs.filter((l) => isLpjOverdue(l)).length
  const totalSelesai = visibleLpjs.filter((l) => l.status === 'Selesai').length

  if (!permissions.canViewLpj) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Laporan Pertanggungjawaban (LPJ)</h1>
          <p className="mt-1 text-sm text-slate-600">Alur pertanggungjawaban resmi: Sekdep → Sekum → Senat → BIMA.</p>
        </div>
        <RestrictedNotice
          title="Modul LPJ Tidak Tersedia untuk Staf/PIC"
          message="Sesuai alur kerja dan matriks RBAC (Tabel 6.1 Laporan EIA), penyusunan LPJ dilakukan oleh Sekdep, pemeriksaan oleh Sekum, dan dipantau oleh BPI, Kadep, serta Bendahara."
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Alur &amp; Tenggat LPJ</h1>
          <p className="mt-1 text-sm text-slate-600">
            Visualisasi alur baku <strong>Sekdep → Sekum → Senat → BIMA</strong> beserta pengingat otomatis LPJ terlambat.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
            {totalTerlambat} Terlambat
          </span>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {totalSelesai} Selesai
          </span>
        </div>
      </div>

      {!permissions.canDraftLpj && !permissions.canReviewLpj && (
        <RestrictedNotice
          compact
          message={`Peran ${roleId} memiliki akses pantau. Sekdep menyusun/mengirim LPJ departemennya dan Sekum memeriksa/meneruskan ke Senat & BIMA.`}
        />
      )}

      {/* Filter status */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: 'ALL', label: 'Semua' },
          { value: 'TERLAMBAT', label: 'Terlambat' },
          { value: 'Belum Disusun', label: 'Belum Disusun' },
          { value: 'Disusun Sekdep', label: 'Disusun Sekdep' },
          { value: 'Diperiksa Sekum', label: 'Diperiksa Sekum' },
          { value: 'Perlu Revisi', label: 'Perlu Revisi' },
          { value: 'Dikirim ke Senat', label: 'Ke Senat' },
          { value: 'Diteruskan ke BIMA', label: 'Ke BIMA' },
          { value: 'Selesai', label: 'Selesai' },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilterStatus(tab.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              filterStatus === tab.value
                ? 'bg-[#0f2942] text-amber-300 shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Daftar kartu LPJ dengan Stepper */}
      <div className="space-y-4">
        {visibleLpjs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Tidak ada LPJ pada kategori filter ini.
          </div>
        ) : (
          visibleLpjs.map((lpj) => {
            const proker = prokerMap[lpj.id_proker]
            const dept = proker ? deptMap[proker.id_departemen] : null
            const sekdep = pengurusMap[lpj.id_sekdep]
            const sekum = pengurusMap[lpj.id_sekum]
            const overdue = isLpjOverdue(lpj)
            const dueSoon = isLpjDueSoon(lpj, 7)
            const days = diffDaysFromToday(lpj.tenggat)
            const stepIdx = getStepIndex(lpj.status)
            const isRevision = lpj.status === 'Perlu Revisi'

            const canSekdepAct =
              permissions.canDraftLpj && proker?.id_departemen === roleConfig.deptId
            const canSekumAct = permissions.canReviewLpj

            return (
              <div
                key={lpj.id_lpj}
                className={`overflow-hidden rounded-xl border bg-white p-5 shadow-sm transition ${
                  overdue ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#0f2942] px-2 py-0.5 text-[11px] font-bold text-amber-300">
                        {dept?.singkatan || '-'}
                      </span>
                      <h3 className="text-base font-extrabold text-[#0f2942]">
                        {proker?.nama || lpj.id_proker}
                      </h3>
                      <StatusBadge status={lpj.status} />
                      {overdue && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Terlambat ({Math.abs(days)} hari)
                        </span>
                      )}
                      {!overdue && dueSoon && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                          <Clock className="h-3.5 w-3.5" />
                          Tenggat {days === 0 ? 'hari ini' : `${days} hari lagi`}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>ID: <strong>{lpj.id_lpj}</strong></span>
                      <span>Sekdep: <strong>{sekdep?.nama || '-'}</strong></span>
                      <span>Sekum: <strong>{sekum?.nama || '-'}</strong></span>
                      <span>
                        Tenggat:{' '}
                        <strong className={overdue ? 'text-red-600' : 'text-slate-700'}>
                          {formatTanggal(lpj.tenggat, true)}
                        </strong>
                      </span>
                      {lpj.tgl_kirim_senat && (
                        <span>Kirim Senat: <strong>{formatTanggal(lpj.tgl_kirim_senat)}</strong></span>
                      )}
                      {lpj.tgl_selesai && (
                        <span>Selesai: <strong className="text-emerald-700">{formatTanggal(lpj.tgl_selesai)}</strong></span>
                      )}
                    </div>
                  </div>

                  {/* Tombol aksi berbasis peran */}
                  <div className="flex flex-wrap gap-2">
                    {canSekdepAct && (lpj.status === 'Belum Disusun' || lpj.status === 'Perlu Revisi') && (
                      <button
                        type="button"
                        onClick={() =>
                          updateLpjStatus(
                            lpj.id_lpj,
                            'Diperiksa Sekum',
                            'Draft LPJ telah disusun/diperbaiki Sekdep dan dikirim ke Sekum untuk diperiksa.',
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4e89] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#163a5f]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Kirim ke Sekum
                      </button>
                    )}

                    {canSekumAct && (lpj.status === 'Disusun Sekdep' || lpj.status === 'Diperiksa Sekum') && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateLpjStatus(
                              lpj.id_lpj,
                              'Perlu Revisi',
                              'Sekum meminta perbaikan lampiran kuitansi dan kelengkapan dokumen.',
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Minta Revisi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateLpjStatus(
                              lpj.id_lpj,
                              'Dikirim ke Senat',
                              'Telah diperiksa Sekum dan diteruskan ke Senat Mahasiswa.',
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4e89] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#163a5f]"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Kirim ke Senat
                        </button>
                      </>
                    )}

                    {canSekumAct && lpj.status === 'Dikirim ke Senat' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateLpjStatus(
                            lpj.id_lpj,
                            'Diteruskan ke BIMA',
                            'Telah lolos review Senat Mahasiswa dan diteruskan ke BIMA.',
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Teruskan ke BIMA
                      </button>
                    )}

                    {canSekumAct && lpj.status === 'Diteruskan ke BIMA' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateLpjStatus(
                            lpj.id_lpj,
                            'Selesai',
                            'LPJ telah disahkan BIMA dan diarsipkan pada repositori periode 2026/2027.',
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Tandai Selesai
                      </button>
                    )}
                  </div>
                </div>

                {/* Stepper 4 Tahap: Sekdep -> Sekum -> Senat -> BIMA */}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {STEPS.map((step, i) => {
                    const isDone = stepIdx > i || lpj.status === 'Selesai'
                    const isCurrent = stepIdx === i && lpj.status !== 'Selesai'
                    const isWarn = isCurrent && isRevision

                    return (
                      <div key={step.key} className="relative flex items-center gap-2.5">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : isWarn
                                ? 'bg-rose-600 text-white ring-4 ring-rose-100'
                                : isCurrent
                                  ? 'bg-amber-500 text-[#0f2942] ring-4 ring-amber-100'
                                  : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {isDone ? <Check className="h-4 w-4" /> : i + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-bold ${
                              isDone ? 'text-emerald-700' : isWarn ? 'text-rose-700' : isCurrent ? 'text-[#0f2942]' : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="truncate text-[10px] text-slate-500">
                            {isWarn ? 'Perlu revisi' : step.desc}
                          </p>
                        </div>
                        {i < STEPS.length - 1 && (
                          <div
                            className={`hidden h-0.5 w-4 shrink-0 sm:block ${
                              stepIdx > i || lpj.status === 'Selesai' ? 'bg-emerald-500' : 'bg-slate-200'
                            }`}
                          />
                        )}
                      </div>
                    )
                  })}
                </div>

                {lpjNotes[lpj.id_lpj] && (
                  <p className="mt-4 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    <span className="font-bold text-slate-800">Catatan:</span> {lpjNotes[lpj.id_lpj]}
                  </p>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
