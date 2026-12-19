import { useMemo, useState } from 'react'
import { Edit3, Plus, Wallet } from 'lucide-react'
import Modal from '../components/Modal'
import RestrictedNotice from '../components/RestrictedNotice'
import { useApp } from '../context/AppContext'
import { formatRupiah, formatTanggal } from '../utils/format'

export default function AnggaranPage() {
  const {
    roleId,
    roleConfig,
    permissions,
    deptMap,
    programKerja,
    prokerMap,
    anggaran,
    upsertAnggaran,
  } = useApp()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    id_proker: 'PRK-01',
    jumlah_rencana: 0,
    jumlah_realisasi: 0,
  })

  // Cek akses RBAC sesuai Tabel 6.1 Laporan EIA
  const visibleRows = useMemo(() => {
    if (!permissions.canViewAnggaran) return []
    return anggaran
      .map((a) => {
        const proker = prokerMap[a.id_proker]
        return { ...a, proker, dept: proker ? deptMap[proker.id_departemen] : null }
      })
      .filter((row) => {
        if (roleId === 'Kadep') return row.proker?.id_departemen === roleConfig.deptId
        return true
      })
  }, [anggaran, permissions.canViewAnggaran, prokerMap, deptMap, roleId, roleConfig])

  const totalRencana = visibleRows.reduce((s, r) => s + Number(r.jumlah_rencana || 0), 0)
  const totalRealisasi = visibleRows.reduce((s, r) => s + Number(r.jumlah_realisasi || 0), 0)
  const totalSisa = totalRencana - totalRealisasi
  const totalPersen = totalRencana > 0 ? Math.round((totalRealisasi / totalRencana) * 100) : 0

  const openAdd = () => {
    setEditing(null)
    const unbudgeted = programKerja.find((p) => !anggaran.some((a) => a.id_proker === p.id_proker))
    setForm({
      id_proker: unbudgeted?.id_proker || programKerja[0]?.id_proker || '',
      jumlah_rencana: 2000000,
      jumlah_realisasi: 0,
    })
    setModalOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setForm({
      id_proker: row.id_proker,
      jumlah_rencana: row.jumlah_rencana,
      jumlah_realisasi: row.jumlah_realisasi,
    })
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    upsertAnggaran({
      id_anggaran: editing?.id_anggaran || null,
      id_proker: form.id_proker,
      jumlah_rencana: form.jumlah_rencana,
      jumlah_realisasi: form.jumlah_realisasi,
    })
    setModalOpen(false)
  }

  if (!permissions.canViewAnggaran) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Anggaran &amp; Keuangan</h1>
          <p className="mt-1 text-sm text-slate-600">Monitoring rencana, realisasi, dan sisa dana per program kerja.</p>
        </div>
        <RestrictedNotice
          title="Modul Anggaran Dibatasi"
          message={`Sesuai matriks hak akses (Tabel 6.1 Laporan EIA), peran ${roleId} tidak memiliki akses ke rincian data anggaran dan keuangan. Silakan beralih ke peran Bendahara, BPI, atau Kadep (bagian departemen sendiri).`}
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Anggaran &amp; Keuangan</h1>
          <p className="mt-1 text-sm text-slate-600">
            Perbandingan rencana, realisasi, dan sisa anggaran per program kerja dilengkapi indikator serapan dana.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          disabled={!permissions.canManageAnggaran}
          title={
            permissions.canManageAnggaran
              ? 'Tambah catatan anggaran baru'
              : 'Hanya Bendahara yang dapat menambah atau mengubah data anggaran'
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#163a5f] disabled:bg-slate-300 disabled:text-slate-500"
        >
          <Plus className="h-4 w-4" />
          Catat Anggaran
        </button>
      </div>

      {!permissions.canManageAnggaran && (
        <RestrictedNotice
          compact
          message={
            roleId === 'Kadep'
              ? `Sebagai Kadep, Anda hanya melihat anggaran Departemen ${deptMap[roleConfig.deptId]?.singkatan}. Pengelolaan data keuangan dilakukan oleh Bendahara.`
              : 'Mode hanya-baca. Hanya Bendahara yang dapat menambah atau memperbarui realisasi anggaran.'
          }
        />
      )}

      {/* Kartu Ringkasan Keuangan */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#0f2942] bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Rencana</p>
          <p className="mt-1.5 text-xl font-extrabold text-[#0f2942]">{formatRupiah(totalRencana)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#1d4e89] bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Realisasi</p>
          <p className="mt-1.5 text-xl font-extrabold text-[#1d4e89]">{formatRupiah(totalRealisasi)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Sisa Anggaran</p>
          <p className={`mt-1.5 text-xl font-extrabold ${totalSisa < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
            {formatRupiah(totalSisa)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">Serapan Dana</p>
            <Wallet className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-1.5 text-xl font-extrabold text-slate-900">{totalPersen}%</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${totalPersen > 100 ? 'bg-red-600' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, totalPersen)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabel Anggaran per Proker */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#e8eef6] text-xs font-bold uppercase tracking-wide text-[#0f2942]">
              <tr>
                <th className="px-4 py-3">Program Kerja</th>
                <th className="px-4 py-3">Dept</th>
                <th className="px-4 py-3 text-right">Rencana</th>
                <th className="px-4 py-3 text-right">Realisasi</th>
                <th className="px-4 py-3 text-right">Sisa</th>
                <th className="px-4 py-3">Serapan</th>
                <th className="px-4 py-3">Tgl Catat</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((row) => {
                const rencana = Number(row.jumlah_rencana || 0)
                const realisasi = Number(row.jumlah_realisasi || 0)
                const sisa = rencana - realisasi
                const persen = rencana > 0 ? Math.round((realisasi / rencana) * 100) : 0
                const isOver = sisa < 0
                const isHigh = !isOver && persen >= 85

                return (
                  <tr key={row.id_anggaran} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0f2942]">{row.proker?.nama || row.id_proker}</p>
                      <p className="text-[11px] text-slate-500">{row.id_anggaran}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        {row.dept?.singkatan || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-700">{formatRupiah(rencana)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#1d4e89]">{formatRupiah(realisasi)}</td>
                    <td className={`px-4 py-3 text-right font-bold ${isOver ? 'text-red-600' : 'text-emerald-700'}`}>
                      {formatRupiah(sisa)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              isOver ? 'bg-red-600' : isHigh ? 'bg-amber-500' : 'bg-[#1d4e89]'
                            }`}
                            style={{ width: `${Math.min(100, persen)}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold ${isOver ? 'text-red-600' : 'text-slate-700'}`}>
                          {persen}%
                        </span>
                      </div>
                      {isOver && <p className="mt-0.5 text-[10px] font-bold text-red-600">Melebihi rencana!</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatTanggal(row.tgl_catat)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        disabled={!permissions.canManageAnggaran}
                        className="rounded-lg p-1.5 text-[#1d4e89] hover:bg-blue-100 disabled:text-slate-300 disabled:hover:bg-transparent"
                        title={permissions.canManageAnggaran ? 'Ubah anggaran' : 'Khusus Bendahara'}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Ubah Anggaran */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Realisasi & Rencana Anggaran' : 'Catat Anggaran Baru'}
        subtitle="Kelola rencana dan realisasi anggaran per program kerja (khusus Bendahara)"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Program Kerja</label>
            <select
              value={form.id_proker}
              disabled={Boolean(editing)}
              onChange={(e) => setForm({ ...form, id_proker: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
            >
              {programKerja.map((p) => (
                <option key={p.id_proker} value={p.id_proker}>
                  {p.nama} ({deptMap[p.id_departemen]?.singkatan})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Jumlah Rencana (Rp)</label>
            <input
              type="number"
              min={0}
              step={50000}
              value={form.jumlah_rencana}
              onChange={(e) => setForm({ ...form, jumlah_rencana: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Jumlah Realisasi (Rp)</label>
            <input
              type="number"
              min={0}
              step={50000}
              value={form.jumlah_realisasi}
              onChange={(e) => setForm({ ...form, jumlah_realisasi: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
              required
            />
          </div>

          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            Perkiraan sisa dana:{' '}
            <strong className={form.jumlah_rencana - form.jumlah_realisasi < 0 ? 'text-red-600' : 'text-emerald-700'}>
              {formatRupiah((Number(form.jumlah_rencana) || 0) - (Number(form.jumlah_realisasi) || 0))}
            </strong>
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
              Simpan Anggaran
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
