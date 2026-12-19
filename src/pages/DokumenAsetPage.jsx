import { useMemo, useState } from 'react'
import { Archive, CheckSquare, Edit3, FolderOpen, KeyRound, Plus, Search, Square } from 'lucide-react'
import Modal from '../components/Modal'
import OfficialAccountsModal from '../components/OfficialAccountsModal'
import RestrictedNotice from '../components/RestrictedNotice'
import { useApp } from '../context/AppContext'

const JENIS_OPTIONS = ['Template', 'Arsip LPJ', 'Database', 'Arsip Periode', 'Dokumen Proker', 'Aset Desain', 'Inventaris', 'Dokumen Kajian', 'Dokumen Keuangan']
const PERIODE_OPTIONS = ['2026/2027', '2025/2026']

export default function DokumenAsetPage() {
  const {
    roleId,
    roleConfig,
    permissions,
    departemen,
    deptMap,
    asetDokumen,
    addAsetDokumen,
    updateAsetDokumen,
    serahTerima,
    toggleSerahTerima,
  } = useApp()

  const [tab, setTab] = useState('aset')
  const [search, setSearch] = useState('')
  const [filterDept, setFilterDept] = useState('ALL')
  const [filterPeriode, setFilterPeriode] = useState('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [accountsOpen, setAccountsOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const [form, setForm] = useState({
    id_departemen: 'DEPT-01',
    jenis: 'Dokumen Proker',
    nama: '',
    periode: '2026/2027',
    lokasi_simpan: '',
  })

  // Bendahara tidak memiliki akses ke aset & dokumen (Tabel 6.1 Laporan EIA)
  const isBlocked = roleId === 'Bendahara'

  const visibleAset = useMemo(() => {
    if (isBlocked) return []
    return asetDokumen.filter((a) => {
      if (roleId === 'Kadep' && a.id_departemen !== roleConfig.deptId) return false
      if (roleId === 'Staf/PIC') {
        // Hanya dokumen relevan dengan dept/proker yang dipegang
        if (a.id_departemen !== roleConfig.deptId) return false
        if (a.jenis === 'Arsip Periode') return false
      }
      if (filterDept !== 'ALL' && a.id_departemen !== filterDept) return false
      if (filterPeriode !== 'ALL' && a.periode !== filterPeriode) return false
      const q = search.trim().toLowerCase()
      if (q) {
        return (
          a.nama.toLowerCase().includes(q) ||
          a.jenis.toLowerCase().includes(q) ||
          a.lokasi_simpan.toLowerCase().includes(q) ||
          (deptMap[a.id_departemen]?.singkatan?.toLowerCase() || '').includes(q)
        )
      }
      return true
    })
  }, [asetDokumen, isBlocked, roleId, roleConfig, filterDept, filterPeriode, search, deptMap])

  const checklistDone = serahTerima.filter((s) => s.selesai).length
  const checklistPct = serahTerima.length > 0 ? Math.round((checklistDone / serahTerima.length) * 100) : 0

  const openAdd = () => {
    setEditing(null)
    setForm({
      id_departemen: roleConfig.deptId || 'DEPT-01',
      jenis: 'Dokumen Proker',
      nama: '',
      periode: '2026/2027',
      lokasi_simpan: 'Drive BEM/01_SDM/',
    })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      id_departemen: item.id_departemen,
      jenis: item.jenis,
      nama: item.nama,
      periode: item.periode,
      lokasi_simpan: item.lokasi_simpan,
    })
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.nama.trim()) return
    if (editing) {
      updateAsetDokumen(editing.id_aset, form)
    } else {
      addAsetDokumen(form)
    }
    setModalOpen(false)
  }

  if (isBlocked) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Dokumen &amp; Aset</h1>
          <p className="mt-1 text-sm text-slate-600">Repositori terpusat, inventaris departemen, dan checklist serah terima periode.</p>
        </div>
        <RestrictedNotice
          title="Modul Dokumen & Aset Dibatasi"
          message="Sesuai matriks hak akses (Tabel 6.1 Laporan EIA), peran Bendahara berfokus pada data anggaran & keuangan sehingga tidak mengelola repositori aset departemen."
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Dokumen &amp; Aset</h1>
          <p className="mt-1 text-sm text-slate-600">
            Repositori arsip per departemen &amp; periode serta checklist serah terima untuk menjaga keberlanjutan data antar periode.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {permissions.canManageAccounts && (
            <button
              type="button"
              onClick={() => setAccountsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <KeyRound className="h-4 w-4 text-amber-600" />
              Kelola Akun Resmi BEM
            </button>
          )}
          <button
            type="button"
            onClick={openAdd}
            disabled={!permissions.canManageAssets}
            title={
              permissions.canManageAssets
                ? 'Tambah aset/dokumen departemen Anda'
                : 'Hanya Kadep yang dapat menambah/mengubah aset departemennya'
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#163a5f] disabled:bg-slate-300 disabled:text-slate-500"
          >
            <Plus className="h-4 w-4" />
            Tambah Aset/Dokumen
          </button>
        </div>
      </div>

      {!permissions.canManageAssets && (
        <RestrictedNotice
          compact
          message={
            roleId === 'Staf/PIC'
              ? 'Sebagai Staf/PIC, hanya dokumen relevan dengan departemen/proker Anda yang ditampilkan (mode baca).'
              : `Pengelolaan (tambah/ubah) aset dan dokumen departemen dilakukan oleh Kadep terkait. Peran ${roleId} memiliki akses lihat.`
          }
        />
      )}

      {/* Tab switching: Daftar Aset & Checklist Serah Terima */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('aset')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition ${
            tab === 'aset'
              ? 'border-[#1d4e89] text-[#0f2942]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FolderOpen className="h-4 w-4" />
          Daftar Aset &amp; Dokumen ({visibleAset.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('checklist')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition ${
            tab === 'checklist'
              ? 'border-amber-500 text-[#0f2942]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Archive className="h-4 w-4" />
          Checklist Serah Terima Periode ({checklistDone}/{serahTerima.length})
        </button>
      </div>

      {tab === 'aset' ? (
        <>
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama dokumen, inventaris, jenis, atau lokasi simpan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#1d4e89] focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              disabled={!permissions.canViewAllAssets}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
            >
              <option value="ALL">Departemen: Semua</option>
              {departemen.map((d) => (
                <option key={d.id_departemen} value={d.id_departemen}>
                  {d.singkatan}
                </option>
              ))}
            </select>
            <select
              value={filterPeriode}
              onChange={(e) => setFilterPeriode(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1d4e89]"
            >
              <option value="ALL">Periode: Semua</option>
              {PERIODE_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#e8eef6] text-xs font-bold uppercase text-[#0f2942]">
                  <tr>
                    <th className="px-4 py-3">Nama Aset / Dokumen</th>
                    <th className="px-4 py-3">Dept</th>
                    <th className="px-4 py-3">Jenis</th>
                    <th className="px-4 py-3">Periode</th>
                    <th className="px-4 py-3">Lokasi Simpan</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleAset.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                        Tidak ada aset atau dokumen yang cocok dengan pencarian.
                      </td>
                    </tr>
                  ) : (
                    visibleAset.map((item) => {
                      const canEditThis =
                        permissions.canManageAssets && item.id_departemen === roleConfig.deptId
                      return (
                        <tr key={item.id_aset} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <p className="font-bold text-[#0f2942]">{item.nama}</p>
                            <p className="text-[11px] text-slate-400">{item.id_aset}</p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                              {deptMap[item.id_departemen]?.singkatan || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1d4e89]">
                              {item.jenis}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-slate-700">{item.periode}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.lokasi_simpan}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              disabled={!canEditThis}
                              className="rounded-lg p-1.5 text-[#1d4e89] hover:bg-blue-100 disabled:text-slate-300 disabled:hover:bg-transparent"
                              title={canEditThis ? 'Ubah aset/dokumen' : 'Khusus Kadep departemen terkait'}
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#0f2942]">Kesiapan Serah Terima Periode 2026/2027</h2>
                <p className="text-xs text-slate-500">
                  Menjawab risiko M3 (hilangnya pengetahuan/arsip saat pergantian pengurus).
                </p>
              </div>
              <span className="text-xl font-extrabold text-[#1d4e89]">{checklistPct}%</span>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-300"
                style={{ width: `${checklistPct}%` }}
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {serahTerima.map((st) => {
              const dept = st.id_departemen ? deptMap[st.id_departemen] : null
              const canToggle =
                roleId === 'BPI' ||
                roleId === 'Sekum' ||
                (roleId === 'Kadep' && st.id_departemen === roleConfig.deptId)

              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!canToggle}
                  onClick={() => toggleSerahTerima(st.id)}
                  className={`flex w-full items-start gap-3 px-5 py-3.5 text-left transition ${
                    canToggle ? 'hover:bg-slate-50' : 'opacity-75'
                  }`}
                >
                  {st.selesai ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold ${
                        st.selesai ? 'text-slate-500 line-through' : 'text-slate-900'
                      }`}
                    >
                      {st.item}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Penanggung jawab: <strong>{st.penanggung_jawab}</strong>
                      {dept ? ` • Departemen ${dept.singkatan}` : ' • Tingkat Organisasi'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      st.selesai
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {st.selesai ? 'Siap' : 'Belum'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Modal Tambah / Ubah Aset */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Aset / Dokumen' : 'Tambah Aset / Dokumen Baru'}
        subtitle="Tersimpan pada repositori departemen Anda selama sesi demo"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Nama Aset / Dokumen</label>
            <input
              type="text"
              required
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Jenis</label>
              <select
                value={form.jenis}
                onChange={(e) => setForm({ ...form, jenis: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
              >
                {JENIS_OPTIONS.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Periode</label>
              <select
                value={form.periode}
                onChange={(e) => setForm({ ...form, periode: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
              >
                {PERIODE_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Lokasi Simpan</label>
            <input
              type="text"
              required
              placeholder="Contoh: Drive BEM/01_SDM/Arsip atau Sekretariat Lemari A1"
              value={form.lokasi_simpan}
              onChange={(e) => setForm({ ...form, lokasi_simpan: e.target.value })}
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
              Simpan
            </button>
          </div>
        </form>
      </Modal>

      <OfficialAccountsModal open={accountsOpen} onClose={() => setAccountsOpen(false)} />
    </div>
  )
}
