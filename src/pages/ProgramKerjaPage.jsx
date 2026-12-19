import { useMemo, useState } from 'react'
import { Edit3, Eye, Plus, Search } from 'lucide-react'
import Modal from '../components/Modal'
import RestrictedNotice from '../components/RestrictedNotice'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { formatTanggal } from '../utils/format'
import { canViewProker } from '../utils/rbac'

const STATUS_OPTIONS = ['Belum Mulai', 'Berjalan', 'Tertunda', 'Selesai']

export default function ProgramKerjaPage() {
  const {
    roleId,
    roleConfig,
    permissions,
    departemen,
    deptMap,
    pengurus,
    pengurusMap,
    programKerja,
    addProker,
    updateProker,
  } = useApp()

  const [search, setSearch] = useState('')
  const [filterDept, setFilterDept] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [detailItem, setDetailItem] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const [form, setForm] = useState({
    id_departemen: 'DEPT-01',
    id_pic: 'PGR-08',
    nama: '',
    tujuan: '',
    tgl_mulai: '2026-12-22',
    tgl_selesai: '2027-01-30',
    status: 'Belum Mulai',
    progres: 0,
    kendala: '',
  })

  const filteredProker = useMemo(() => {
    return programKerja.filter((p) => {
      if (!canViewProker(roleId, p)) return false
      if (filterDept !== 'ALL' && p.id_departemen !== filterDept) return false
      if (filterStatus !== 'ALL' && p.status !== filterStatus) return false
      const q = search.trim().toLowerCase()
      if (q) {
        const picName = pengurusMap[p.id_pic]?.nama?.toLowerCase() || ''
        const deptName = deptMap[p.id_departemen]?.singkatan?.toLowerCase() || ''
        return (
          p.nama.toLowerCase().includes(q) ||
          p.tujuan.toLowerCase().includes(q) ||
          picName.includes(q) ||
          deptName.includes(q)
        )
      }
      return true
    })
  }, [programKerja, roleId, filterDept, filterStatus, search, pengurusMap, deptMap])

  const openAddForm = () => {
    const defaultDept = roleConfig.deptId || 'DEPT-01'
    const firstPic = pengurus.find((pg) => pg.id_departemen === defaultDept)?.id_pengurus || pengurus[0]?.id_pengurus
    setEditingItem(null)
    setForm({
      id_departemen: defaultDept,
      id_pic: firstPic,
      nama: '',
      tujuan: '',
      tgl_mulai: '2026-12-22',
      tgl_selesai: '2027-01-30',
      status: 'Belum Mulai',
      progres: 0,
      kendala: '',
    })
    setFormOpen(true)
  }

  const openEditForm = (item) => {
    setEditingItem(item)
    setForm({
      id_departemen: item.id_departemen,
      id_pic: item.id_pic,
      nama: item.nama,
      tujuan: item.tujuan,
      tgl_mulai: item.tgl_mulai,
      tgl_selesai: item.tgl_selesai,
      status: item.status,
      progres: item.progres,
      kendala: item.kendala || '',
    })
    setFormOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.nama.trim()) return
    if (editingItem) {
      updateProker(editingItem.id_proker, form)
      if (detailItem?.id_proker === editingItem.id_proker) {
        setDetailItem({ ...detailItem, ...form })
      }
    } else {
      addProker(form)
    }
    setFormOpen(false)
  }

  const canEditItem = (item) => {
    if (roleId === 'Kadep') return item.id_departemen === roleConfig.deptId
    if (roleId === 'Staf/PIC') return roleConfig.picProkerIds.includes(item.id_proker)
    return false
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Program Kerja</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pemantauan seluruh status, persentase progres, PIC, jadwal pelaksanaan, serta kendala program kerja BEM.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          disabled={!permissions.canAddProker}
          title={
            permissions.canAddProker
              ? 'Tambah program kerja baru'
              : 'Hanya Kadep yang dapat menambahkan proker baru pada departemennya'
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#163a5f] disabled:bg-slate-300 disabled:text-slate-500"
        >
          <Plus className="h-4 w-4" />
          Tambah Proker
        </button>
      </div>

      {!permissions.canViewAllProker && (
        <RestrictedNotice
          compact
          message={
            roleId === 'Staf/PIC'
              ? 'Sebagai Staf/PIC, daftar dibatasi hanya pada program kerja yang Anda pegang. Anda dapat memperbarui progres & kendala proker tersebut.'
              : `Sebagai ${roleId}, Anda hanya melihat program kerja Departemen ${deptMap[roleConfig.deptId]?.singkatan || '-'}.`
          }
        />
      )}

      {/* Toolbar filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama proker, tujuan, departemen, atau PIC..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#1d4e89] focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <select
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
          disabled={!permissions.canViewAllProker}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
          aria-label="Filter departemen"
        >
          <option value="ALL">Departemen: Semua</option>
          {departemen.map((d) => (
            <option key={d.id_departemen} value={d.id_departemen}>
              {d.singkatan} — {d.nama}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1d4e89]"
          aria-label="Filter status"
        >
          <option value="ALL">Status: Semua</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Tabel Program Kerja */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#e8eef6] text-xs font-bold uppercase tracking-wide text-[#0f2942]">
              <tr>
                <th className="px-4 py-3">Program Kerja</th>
                <th className="px-4 py-3">Departemen</th>
                <th className="px-4 py-3">PIC</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Progres</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProker.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                    Tidak ada program kerja yang sesuai dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filteredProker.map((item) => {
                  const dept = deptMap[item.id_departemen]
                  const pic = pengurusMap[item.id_pic]
                  return (
                    <tr key={item.id_proker} className="transition hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setDetailItem(item)}
                          className="text-left font-bold text-[#0f2942] hover:text-[#1d4e89] hover:underline"
                        >
                          {item.nama}
                        </button>
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{item.kendala || 'Tidak ada kendala tercatat'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                          {dept?.singkatan || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700">{pic?.nama || '-'}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatTanggal(item.tgl_mulai)} – {formatTanggal(item.tgl_selesai)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full ${
                                item.progres >= 100
                                  ? 'bg-emerald-500'
                                  : item.status === 'Tertunda'
                                    ? 'bg-amber-500'
                                    : 'bg-[#1d4e89]'
                              }`}
                              style={{ width: `${item.progres}%` }}
                            />
                          </div>
                          <span className="w-8 text-xs font-bold text-slate-700">{item.progres}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailItem(item)}
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200 hover:text-[#0f2942]"
                            title="Lihat detail proker"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            disabled={!canEditItem(item)}
                            className="rounded-lg p-1.5 text-[#1d4e89] hover:bg-blue-100 disabled:text-slate-300 disabled:hover:bg-transparent"
                            title={
                              canEditItem(item)
                                ? 'Ubah status, progres, dan kendala'
                                : 'Hanya Kadep dept terkait atau Staf/PIC proker ini yang dapat mengubah'
                            }
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Proker */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.nama || ''}
        subtitle={
          detailItem
            ? `${detailItem.id_proker} • Departemen ${deptMap[detailItem.id_departemen]?.nama || '-'}`
            : ''
        }
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detailItem.status} />
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#1d4e89]">
                Progres {detailItem.progres}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1d4e89]"
                style={{ width: `${detailItem.progres}%` }}
              />
            </div>

            <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Penanggung Jawab (PIC)</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {pengurusMap[detailItem.id_pic]?.nama || '-'} ({pengurusMap[detailItem.id_pic]?.jabatan || '-'})
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Jadwal Pelaksanaan</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {formatTanggal(detailItem.tgl_mulai, true)} – {formatTanggal(detailItem.tgl_selesai, true)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">Tujuan Program</h4>
              <p className="mt-1 leading-relaxed text-slate-700">{detailItem.tujuan}</p>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wide text-amber-800">Kendala & Kebutuhan Bantuan</h4>
              <p className="mt-1 text-sm text-amber-950">
                {detailItem.kendala || 'Belum ada kendala yang dilaporkan.'}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {canEditItem(detailItem) && (
                <button
                  type="button"
                  onClick={() => openEditForm(detailItem)}
                  className="rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white hover:bg-[#163a5f]"
                >
                  Perbarui Progres / Kendala
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Tambah / Ubah Proker */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingItem ? 'Ubah Program Kerja' : 'Tambah Program Kerja Baru'}
        subtitle="Perubahan tersimpan sementara selama sesi demo berjalan"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Nama Program Kerja</label>
            <input
              type="text"
              required
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              disabled={roleId === 'Staf/PIC'}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Departemen</label>
              <select
                value={form.id_departemen}
                onChange={(e) => setForm({ ...form, id_departemen: e.target.value })}
                disabled={Boolean(roleConfig.deptId)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
              >
                {departemen.map((d) => (
                  <option key={d.id_departemen} value={d.id_departemen}>
                    {d.singkatan} — {d.nama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">PIC Program</label>
              <select
                value={form.id_pic}
                onChange={(e) => setForm({ ...form, id_pic: e.target.value })}
                disabled={roleId === 'Staf/PIC'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
              >
                {pengurus.map((pg) => (
                  <option key={pg.id_pengurus} value={pg.id_pengurus}>
                    {pg.nama} ({deptMap[pg.id_departemen]?.singkatan})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Tujuan</label>
            <textarea
              rows={2}
              value={form.tujuan}
              onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Tanggal Mulai</label>
              <input
                type="date"
                value={form.tgl_mulai}
                onChange={(e) => setForm({ ...form, tgl_mulai: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Tanggal Selesai</label>
              <input
                type="date"
                value={form.tgl_selesai}
                onChange={(e) => setForm({ ...form, tgl_selesai: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Progres: <span className="text-[#1d4e89]">{form.progres}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.progres}
                onChange={(e) => setForm({ ...form, progres: Number(e.target.value) })}
                className="mt-2 w-full accent-[#1d4e89]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Kendala</label>
            <textarea
              rows={2}
              placeholder="Tuliskan hambatan atau kebutuhan bantuan dari BPI/departemen lain..."
              value={form.kendala}
              onChange={(e) => setForm({ ...form, kendala: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white hover:bg-[#163a5f]"
            >
              {editingItem ? 'Simpan Perubahan' : 'Simpan Proker'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
