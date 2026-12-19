import { useEffect, useState } from 'react'
import { Check, Send } from 'lucide-react'
import RestrictedNotice from '../components/RestrictedNotice'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { formatTanggal } from '../utils/format'

const ASPIRASI_STEPS = ['Masuk', 'Ditugaskan', 'Diproses', 'Selesai']
const KATEGORI_OPTIONS = [
  'Fasilitas Kampus',
  'Akademik',
  'Kebijakan & Advokasi',
  'Informasi & Publikasi',
  'Kegiatan Mahasiswa',
  'Kewirausahaan',
  'Organisasi & Kaderisasi',
  'Kesejahteraan',
]

export default function AspirasiPage() {
  const { roleId, roleConfig, permissions, departemen, deptMap, aspirasi, addAspirasi, updateAspirasi } = useApp()

  // Form kirim aspirasi (kiri wireframe 3)
  const [kategori, setKategori] = useState(KATEGORI_OPTIONS[0])
  const [deptTujuan, setDeptTujuan] = useState('DEPT-05')
  const [isi, setIsi] = useState('')

  // Pelacakan aspirasi terpilih (kanan wireframe 3)
  const [selectedId, setSelectedId] = useState(aspirasi[0]?.id_aspirasi || null)
  const [filterStatus, setFilterStatus] = useState('ALL')

  const selected = aspirasi.find((a) => a.id_aspirasi === selectedId) || aspirasi[0] || null
  const [editDept, setEditDept] = useState(selected?.id_departemen || 'DEPT-05')
  const [editStatus, setEditStatus] = useState(selected?.status || 'Masuk')
  const [editNote, setEditNote] = useState(selected?.tindak_lanjut || '')

  useEffect(() => {
    if (!selected) return
    setEditDept(selected.id_departemen)
    setEditStatus(selected.status)
    setEditNote(selected.tindak_lanjut || '')
  }, [selected])

  const handleKirim = (e) => {
    e.preventDefault()
    if (!isi.trim()) return
    const created = addAspirasi({ id_departemen: deptTujuan, kategori, isi })
    setIsi('')
    setSelectedId(created.id_aspirasi)
  }

  const handleSimpanTindakLanjut = (e) => {
    e.preventDefault()
    if (!selected) return
    updateAspirasi(selected.id_aspirasi, {
      id_departemen: editDept,
      status: editStatus,
      tindak_lanjut: editNote.trim(),
    })
  }

  const filteredList = aspirasi.filter((a) => {
    if (filterStatus !== 'ALL' && a.status !== filterStatus) return false
    return true
  })

  const currentStepIdx = selected ? ASPIRASI_STEPS.indexOf(selected.status) : 0
  const canUpdateSelected =
    permissions.canManageAspirasi ||
    ((roleId === 'Kadep' || roleId === 'Sekdep') && selected?.id_departemen === roleConfig.deptId)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Aspirasi mahasiswa</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kirim aspirasi, tugaskan ke departemen terkait, dan lacak progres tindak lanjut hingga selesai secara transparan.
        </p>
      </div>

      {/* 2 Kolom atas mengikuti wireframe 3 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kiri: Form Kirim Aspirasi */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <h2 className="mb-4 text-base font-bold text-[#0f2942]">Kirim aspirasi</h2>
          <form onSubmit={handleKirim} className="space-y-3.5 text-sm">
            <div>
              <label htmlFor="asp-kategori" className="mb-1 block text-xs font-bold text-slate-700">
                Kategori
              </label>
              <select
                id="asp-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
              >
                {KATEGORI_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="asp-dept" className="mb-1 block text-xs font-bold text-slate-700">
                Departemen tujuan
              </label>
              <select
                id="asp-dept"
                value={deptTujuan}
                onChange={(e) => setDeptTujuan(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
              >
                {departemen.map((d) => (
                  <option key={d.id_departemen} value={d.id_departemen}>
                    {d.singkatan} — {d.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="asp-isi" className="mb-1 block text-xs font-bold text-slate-700">
                Isi aspirasi
              </label>
              <textarea
                id="asp-isi"
                rows={5}
                required
                placeholder="Sampaikan saran, keluhan fasilitas, atau masukan program bagi KM-UBakrie..."
                value={isi}
                onChange={(e) => setIsi(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4e89] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#163a5f]"
              >
                <Send className="h-3.5 w-3.5" />
                Kirim
              </button>
            </div>
          </form>
        </section>

        {/* Kanan: Pelacakan Aspirasi (mengikuti wireframe 3) */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0f2942]">
              Pelacakan aspirasi ({roleId === 'BPI' ? 'tampilan BPI' : `peran ${roleId}`})
            </h2>
            {selected && <StatusBadge status={selected.status} />}
          </div>

          {!selected ? (
            <p className="py-10 text-center text-sm text-slate-500">Pilih salah satu aspirasi dari daftar di bawah.</p>
          ) : (
            <div className="space-y-5">
              {/* Stepper garis horizontal */}
              <div className="relative flex items-center justify-between px-2 pt-2">
                <div className="absolute left-6 right-6 top-6 h-0.5 bg-slate-200" />
                <div
                  className="absolute left-6 top-6 h-0.5 bg-emerald-500 transition-all duration-300"
                  style={{ width: `calc(${(Math.max(0, currentStepIdx) / (ASPIRASI_STEPS.length - 1)) * 100}% - 12px)` }}
                />
                {ASPIRASI_STEPS.map((st, i) => {
                  const isDone = i < currentStepIdx || selected.status === 'Selesai'
                  const isActive = i === currentStepIdx && selected.status !== 'Selesai'
                  return (
                    <div key={st} className="relative z-10 flex flex-col items-center">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                          isDone
                            ? 'border-emerald-600 bg-emerald-500 text-white'
                            : isActive
                              ? 'border-amber-600 bg-amber-400 text-[#0f2942] ring-4 ring-amber-100'
                              : 'border-slate-300 bg-white text-slate-400'
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : i + 1}
                      </div>
                      <span
                        className={`mt-1.5 text-[11px] font-bold ${
                          isDone ? 'text-emerald-700' : isActive ? 'text-[#0f2942]' : 'text-slate-400'
                        }`}
                      >
                        {st}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Detail aspirasi */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    <strong className="text-slate-800">{selected.id_aspirasi}</strong> • {selected.kategori}
                  </span>
                  <span>Masuk {formatTanggal(selected.tgl_masuk)}</span>
                </div>
                <p className="mt-2 leading-relaxed text-slate-800">{selected.isi}</p>
                <p className="mt-2 text-xs text-slate-600">
                  Ditugaskan ke:{' '}
                  <strong className="text-[#0f2942]">
                    {deptMap[selected.id_departemen]?.singkatan} — {deptMap[selected.id_departemen]?.nama}
                  </strong>
                </p>
              </div>

              {/* Form penugasan & catatan tindak lanjut */}
              {canUpdateSelected ? (
                <form onSubmit={handleSimpanTindakLanjut} className="space-y-3 text-sm">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">Tugaskan ke departemen</label>
                      <select
                        value={editDept}
                        disabled={!permissions.canManageAspirasi}
                        onChange={(e) => setEditDept(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
                      >
                        {departemen.map((d) => (
                          <option key={d.id_departemen} value={d.id_departemen}>
                            {d.singkatan} — {d.nama}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">Status tindak lanjut</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#1d4e89]"
                      >
                        {ASPIRASI_STEPS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Catatan tindak lanjut</label>
                    <textarea
                      rows={3}
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Tuliskan hasil koordinasi atau tindak lanjut yang telah dilakukan..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-[#1d4e89]"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-bold text-amber-300 hover:bg-[#163a5f]"
                    >
                      Simpan Tindak Lanjut
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-2">
                  {selected.tindak_lanjut && (
                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                      <span className="font-bold text-slate-900">Catatan tindak lanjut:</span> {selected.tindak_lanjut}
                    </div>
                  )}
                  <RestrictedNotice
                    compact
                    message="Hanya BPI (penugasan lintas departemen) atau Kadep/Sekdep departemen tujuan yang dapat memperbarui status aspirasi."
                  />
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Daftar seluruh aspirasi */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-bold text-[#0f2942]">Daftar Aspirasi Masuk ({filteredList.length})</h2>
          <div className="flex flex-wrap gap-1.5">
            {['ALL', ...ASPIRASI_STEPS].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterStatus === st
                    ? 'bg-[#0f2942] text-amber-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'ALL' ? 'Semua' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredList.map((asp) => {
            const isSelected = selected?.id_aspirasi === asp.id_aspirasi
            return (
              <button
                key={asp.id_aspirasi}
                type="button"
                onClick={() => setSelectedId(asp.id_aspirasi)}
                className={`flex w-full flex-col gap-2 px-5 py-3.5 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                  isSelected ? 'bg-amber-50/70 ring-1 ring-inset ring-amber-200' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#0f2942]">{asp.id_aspirasi}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {deptMap[asp.id_departemen]?.singkatan || '-'}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{asp.kategori}</span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-slate-800">{asp.isi}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs text-slate-400">{formatTanggal(asp.tgl_masuk)}</span>
                  <StatusBadge status={asp.status} />
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
