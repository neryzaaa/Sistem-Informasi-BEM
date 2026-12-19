import { useMemo, useState } from 'react'
import { AlertTriangle, CalendarDays, ChevronLeft, ChevronRight, MapPin, Plus, Users } from 'lucide-react'
import Modal from '../components/Modal'
import RestrictedNotice from '../components/RestrictedNotice'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { departmentColorMap } from '../data/departemen'
import { formatBulanTahun, formatTanggal } from '../utils/format'
import { findAgendaConflicts } from '../utils/notifications'

const HARI_LABEL = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export default function AgendaPage() {
  const { permissions, deptMap, programKerja, prokerMap, agendas, addAgenda } = useApp()

  // Default Desember 2026 (agar bentrok 23 Des 2026 langsung terlihat jelas!)
  const [year, setYear] = useState(2026)
  const [month, setMonth] = useState(11) // 0-indexed: 11 = Desember
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState('2026-12-23')

  const [form, setForm] = useState({
    id_proker: programKerja[0]?.id_proker || 'PRK-01',
    tanggal: '2026-12-23',
    lokasi: '',
    pihak_terkait: '',
  })

  const conflicts = useMemo(() => findAgendaConflicts(agendas), [agendas])
  const conflictEntries = Object.entries(conflicts)

  const agendasByDate = useMemo(() => {
    const map = {}
    for (const ag of agendas) {
      if (!map[ag.tanggal]) map[ag.tanggal] = []
      map[ag.tanggal].push(ag)
    }
    return map
  }, [agendas])

  // Bangun grid kalender bulanan
  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < firstDay; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      cells.push({ day: d, iso })
    }
    return cells
  }, [year, month])

  const prevMonth = () => {
    if (month === 0) {
      setYear((y) => y - 1)
      setMonth(11)
    } else {
      setMonth((m) => m - 1)
    }
  }

  const nextMonth = () => {
    if (month === 11) {
      setYear((y) => y + 1)
      setMonth(0)
    } else {
      setMonth((m) => m + 1)
    }
  }

  const selectedDayAgendas = agendasByDate[selectedDate] || []
  const sortedAgendas = useMemo(
    () => [...agendas].sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
    [agendas],
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.id_proker || !form.tanggal || !form.lokasi.trim()) return
    addAgenda(form)
    setSelectedDate(form.tanggal)
    const [y, m] = form.tanggal.split('-').map(Number)
    if (y && m) {
      setYear(y)
      setMonth(m - 1)
    }
    setModalOpen(false)
    setForm({ ...form, lokasi: '', pihak_terkait: '' })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Agenda &amp; Kalender Bersama</h1>
          <p className="mt-1 text-sm text-slate-600">
            Satu kalender kegiatan lintas 7 departemen dengan deteksi otomatis apabila ada jadwal bentrok pada tanggal yang sama.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm((f) => ({ ...f, tanggal: selectedDate }))
            setModalOpen(true)
          }}
          disabled={!permissions.canAddAgenda}
          title={
            permissions.canAddAgenda
              ? 'Tambahkan agenda baru ke kalender bersama'
              : 'Peran ini hanya dapat melihat kalender bersama'
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#163a5f] disabled:bg-slate-300 disabled:text-slate-500"
        >
          <Plus className="h-4 w-4" />
          Tambah Agenda
        </button>
      </div>

      {/* Peringatan otomatis jadwal bentrok */}
      {conflictEntries.length > 0 && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-red-100 p-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h2 className="text-sm font-extrabold text-red-900">
                Peringatan Bentrok Jadwal Terdeteksi ({conflictEntries.length} tanggal)
              </h2>
              <ul className="mt-1.5 space-y-1 text-xs text-red-800">
                {conflictEntries.map(([tgl, items]) => (
                  <li key={tgl}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDate(tgl)
                        const [y, m] = tgl.split('-').map(Number)
                        setYear(y)
                        setMonth(m - 1)
                      }}
                      className="text-left hover:underline"
                    >
                      <strong>{formatTanggal(tgl, true)}:</strong>{' '}
                      {items
                        .map((ag) => {
                          const p = prokerMap[ag.id_proker]
                          const d = p ? deptMap[p.id_departemen] : null
                          return `${p?.nama || ag.id_proker} (${d?.singkatan || '-'} — ${ag.lokasi})`
                        })
                        .join(' bentrok dengan ')}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {!permissions.canAddAgenda && (
        <RestrictedNotice
          compact
          message="Anda dapat memantau seluruh agenda lintas departemen, namun penambahan agenda dinonaktifkan untuk peran ini."
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Grid Kalender Bulanan */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0f2942]">
              <CalendarDays className="h-5 w-5 text-[#1d4e89]" />
              {formatBulanTahun(year, month)}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevMonth}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setYear(2026)
                  setMonth(11)
                  setSelectedDate('2026-12-23')
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Des 2026
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase text-slate-500">
            {HARI_LABEL.map((h) => (
              <div key={h} className="py-1">
                {h}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-20 rounded-lg bg-slate-50/60 sm:h-24" />
              }
              const items = agendasByDate[cell.iso] || []
              const hasConflict = Boolean(conflicts[cell.iso])
              const isSelected = selectedDate === cell.iso
              const isToday = cell.iso === '2026-12-20'

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  className={`flex h-20 flex-col items-start overflow-hidden rounded-lg border p-1.5 text-left transition sm:h-24 ${
                    hasConflict
                      ? 'border-red-400 bg-red-50/80 ring-1 ring-red-200'
                      : isSelected
                        ? 'border-[#1d4e89] bg-blue-50/70 ring-1 ring-blue-200'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                        isToday
                          ? 'bg-amber-500 text-[#0f2942]'
                          : hasConflict
                            ? 'text-red-700'
                            : 'text-slate-700'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {hasConflict && (
                      <AlertTriangle className="h-3.5 w-3.5 text-red-600" title="Jadwal bentrok" />
                    )}
                  </div>
                  <div className="mt-1 flex w-full flex-col gap-0.5 overflow-hidden">
                    {items.slice(0, 2).map((ag) => {
                      const p = prokerMap[ag.id_proker]
                      const color = departmentColorMap[p?.id_departemen] || { bg: 'bg-blue-100', text: 'text-blue-800' }
                      return (
                        <span
                          key={ag.id_agenda}
                          className={`block truncate rounded px-1 py-0.5 text-[10px] font-bold ${
                            hasConflict ? 'bg-red-600 text-white' : `${color.bg} ${color.text}`
                          }`}
                        >
                          {deptMap[p?.id_departemen]?.singkatan || ''} {p?.nama || ag.id_proker}
                        </span>
                      )
                    })}
                    {items.length > 2 && (
                      <span className="text-[9px] font-semibold text-slate-500">+{items.length - 2} lagi</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Panel Detail Tanggal Terpilih */}
        <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Agenda Tanggal</p>
              <h3 className="text-base font-extrabold text-[#0f2942]">{formatTanggal(selectedDate, true)}</h3>
            </div>
            {conflicts[selectedDate] && <StatusBadge status="Bentrok" />}
          </div>

          <div className="mt-4 space-y-3">
            {selectedDayAgendas.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Belum ada kegiatan yang dijadwalkan pada tanggal ini.
              </p>
            ) : (
              selectedDayAgendas.map((ag) => {
                const proker = prokerMap[ag.id_proker]
                const dept = proker ? deptMap[proker.id_departemen] : null
                const isConflict = Boolean(conflicts[ag.tanggal])

                return (
                  <div
                    key={ag.id_agenda}
                    className={`rounded-xl border p-3.5 ${
                      isConflict ? 'border-red-300 bg-red-50/70' : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#0f2942] px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {dept?.singkatan || '-'}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">{ag.id_agenda}</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-[#0f2942]">{proker?.nama || ag.id_proker}</p>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {ag.lokasi}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {ag.pihak_terkait}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </aside>
      </div>

      {/* Tabel seluruh 10+ agenda */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-[#0f2942]">Seluruh Jadwal Agenda ({sortedAgendas.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#e8eef6] text-xs font-bold uppercase text-[#0f2942]">
              <tr>
                <th className="px-4 py-2.5">Tanggal</th>
                <th className="px-4 py-2.5">Program Kerja</th>
                <th className="px-4 py-2.5">Dept</th>
                <th className="px-4 py-2.5">Lokasi</th>
                <th className="px-4 py-2.5">Pihak Terkait</th>
                <th className="px-4 py-2.5">Status Jadwal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedAgendas.map((ag) => {
                const proker = prokerMap[ag.id_proker]
                const dept = proker ? deptMap[proker.id_departemen] : null
                const isConflict = Boolean(conflicts[ag.tanggal])
                return (
                  <tr
                    key={ag.id_agenda}
                    onClick={() => {
                      setSelectedDate(ag.tanggal)
                      const [y, m] = ag.tanggal.split('-').map(Number)
                      setYear(y)
                      setMonth(m - 1)
                    }}
                    className={`cursor-pointer transition ${
                      isConflict ? 'bg-red-50/50 hover:bg-red-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-2.5 text-xs font-bold text-slate-800">{formatTanggal(ag.tanggal)}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#0f2942]">{proker?.nama || ag.id_proker}</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        {dept?.singkatan || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{ag.lokasi}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{ag.pihak_terkait}</td>
                    <td className="px-4 py-2.5">
                      {isConflict ? (
                        <StatusBadge status="Bentrok" />
                      ) : (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          Aman
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Tambah Agenda */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Tambah Agenda Kegiatan"
        subtitle="Sistem akan otomatis memeriksa potensi bentrok jadwal pada tanggal yang dipilih"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Program Kerja</label>
            <select
              value={form.id_proker}
              onChange={(e) => setForm({ ...form, id_proker: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
            >
              {programKerja.map((p) => (
                <option key={p.id_proker} value={p.id_proker}>
                  {p.nama} ({deptMap[p.id_departemen]?.singkatan})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Tanggal Pelaksanaan</label>
            <input
              type="date"
              required
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
            {agendasByDate[form.tanggal]?.length > 0 && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-red-600">
                <AlertTriangle className="h-3.5 w-3.5" />
                Perhatian: sudah ada {agendasByDate[form.tanggal].length} agenda di tanggal ini!
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Lokasi</label>
            <input
              type="text"
              required
              placeholder="Contoh: Student Center Lt. 2 / Auditorium Bakrie"
              value={form.lokasi}
              onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Pihak Terkait</label>
            <input
              type="text"
              placeholder="Contoh: BIMA, Senat Mahasiswa, UKM"
              value={form.pihak_terkait}
              onChange={(e) => setForm({ ...form, pihak_terkait: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white hover:bg-[#163a5f]"
            >
              Simpan Agenda
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
