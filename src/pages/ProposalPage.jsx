import { useMemo, useState } from 'react'
import { ExternalLink, History, Plus, Search } from 'lucide-react'
import Modal from '../components/Modal'
import RestrictedNotice from '../components/RestrictedNotice'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { formatTanggal, isLpjOverdue } from '../utils/format'
import { getLatestProposalsByProker } from '../utils/notifications'
import { canViewProker } from '../utils/rbac'

const PROPOSAL_STATUSES = ['Penyusunan', 'Diperiksa', 'Perlu Revisi', 'Disetujui']

export default function ProposalPage() {
  const {
    roleId,
    roleConfig,
    permissions,
    departemen,
    deptMap,
    pengurusMap,
    programKerja,
    proposals,
    proposalNotes,
    lpjs,
    addProposal,
    updateProposalStatus,
  } = useApp()

  const [search, setSearch] = useState('')
  const [filterDept, setFilterDept] = useState('ALL')
  const [selectedProker, setSelectedProker] = useState(null)
  const [submitModalOpen, setSubmitModalOpen] = useState(false)

  const [newForm, setNewForm] = useState({
    id_proker: 'PRK-02',
    status: 'Penyusunan',
    link_dokumen: '',
    catatan: '',
  })

  const [statusNote, setStatusNote] = useState('')

  const latestMap = useMemo(() => getLatestProposalsByProker(proposals), [proposals])
  const lpjByProker = useMemo(() => Object.fromEntries(lpjs.map((l) => [l.id_proker, l])), [lpjs])

  const rows = useMemo(() => {
    return programKerja
      .filter((p) => {
        if (!canViewProker(roleId, p)) return false
        if (filterDept !== 'ALL' && p.id_departemen !== filterDept) return false
        const q = search.trim().toLowerCase()
        if (q) {
          const deptName = deptMap[p.id_departemen]?.singkatan?.toLowerCase() || ''
          const picName = pengurusMap[p.id_pic]?.nama?.toLowerCase() || ''
          return p.nama.toLowerCase().includes(q) || deptName.includes(q) || picName.includes(q)
        }
        return true
      })
      .map((p) => ({
        proker: p,
        dept: deptMap[p.id_departemen],
        pic: pengurusMap[p.id_pic],
        latestProposal: latestMap[p.id_proker] || null,
        lpj: lpjByProker[p.id_proker] || null,
      }))
  }, [programKerja, roleId, filterDept, search, deptMap, pengurusMap, latestMap, lpjByProker])

  const allowedProkersForSubmit = programKerja.filter((p) => {
    if (roleId === 'Sekdep') return p.id_departemen === roleConfig.deptId
    return false
  })

  const historyForSelected = useMemo(() => {
    if (!selectedProker) return []
    return proposals
      .filter((p) => p.id_proker === selectedProker.id_proker)
      .sort((a, b) => {
        const va = parseInt(String(a.versi).replace(/\D/g, ''), 10) || 1
        const vb = parseInt(String(b.versi).replace(/\D/g, ''), 10) || 1
        return vb - va
      })
  }, [selectedProker, proposals])

  const handleOpenSubmit = () => {
    const first = allowedProkersForSubmit[0]?.id_proker || programKerja[0]?.id_proker || ''
    setNewForm({ id_proker: first, status: 'Penyusunan', link_dokumen: '', catatan: '' })
    setSubmitModalOpen(true)
  }

  const handleCreateProposal = (e) => {
    e.preventDefault()
    if (!newForm.id_proker) return
    addProposal(newForm)
    setSubmitModalOpen(false)
  }

  const canChangeStatus = (proker) => {
    if (roleId === 'BPI') return true
    if (roleId === 'Sekdep') return proker.id_departemen === roleConfig.deptId
    return false
  }

  return (
    <div className="space-y-5">
      {/* Header mengikuti wireframe 2: Status proposal dan LPJ */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Status proposal dan LPJ</h1>
          <p className="mt-1 text-sm text-slate-600">
            Melacak posisi proposal baku (<span className="font-medium">Penyusunan, Diperiksa, Perlu Revisi, Disetujui</span>), riwayat versi, dan status LPJ per program kerja.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenSubmit}
          disabled={!permissions.canManageProposal}
          title={
            permissions.canManageProposal
              ? 'Ajukan versi proposal baru untuk departemen Anda'
              : 'Hanya Sekdep yang dapat mengajukan versi proposal baru'
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#163a5f] disabled:bg-slate-300 disabled:text-slate-500"
        >
          <Plus className="h-4 w-4" />
          Ajukan proposal
        </button>
      </div>

      {!permissions.canManageProposal && !permissions.canReviewProposal && (
        <RestrictedNotice
          compact
          message={`Peran ${roleId} memiliki akses lihat pada halaman proposal. Tombol ajukan proposal aktif untuk Sekdep, dan pemeriksaan/ubah status aktif untuk BPI & Sekdep departemen terkait.`}
        />
      )}

      {/* Toolbar mengikuti wireframe 2 */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari program..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#1d4e89] focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <select
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
          disabled={!permissions.canViewAllProposal}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1d4e89] disabled:bg-slate-100"
        >
          <option value="ALL">Departemen: Semua</option>
          {departemen.map((d) => (
            <option key={d.id_departemen} value={d.id_departemen}>
              {d.singkatan}
            </option>
          ))}
        </select>
      </div>

      {/* Tabel gabungan sesuai wireframe 2 */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#dce6f5] text-xs font-bold text-[#0f2942]">
              <tr>
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Departemen</th>
                <th className="px-4 py-3">PIC</th>
                <th className="px-4 py-3">Proposal</th>
                <th className="px-4 py-3">LPJ</th>
                <th className="px-4 py-3">Tenggat LPJ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ proker, dept, pic, latestProposal, lpj }) => {
                const overdue = isLpjOverdue(lpj)
                return (
                  <tr
                    key={proker.id_proker}
                    onClick={() => {
                      setSelectedProker(proker)
                      setStatusNote(proposalNotes[latestProposal?.id_proposal] || '')
                    }}
                    className="cursor-pointer transition hover:bg-blue-50/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0f2942]">{proker.nama}</p>
                      <p className="text-[11px] text-slate-500">
                        {latestProposal ? `Versi terbaru: ${latestProposal.versi}` : 'Belum ada proposal'}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        {dept?.singkatan || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{pic?.nama || '-'}</td>
                    <td className="px-4 py-3">
                      {latestProposal ? (
                        <StatusBadge status={latestProposal.status} />
                      ) : (
                        <span className="text-xs text-slate-400">Belum diajukan</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {lpj ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={lpj.status} />
                          {overdue && <StatusBadge status="Terlambat" />}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className={`px-4 py-3 text-xs font-medium ${overdue ? 'font-bold text-red-600' : 'text-slate-600'}`}>
                      {lpj ? formatTanggal(lpj.tenggat) : '-'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
          Klik satu baris untuk melihat riwayat status &amp; versi proposal, catatan revisi, serta tautan dokumen.
        </div>
      </div>

      {/* Modal Riwayat Versi & Ubah Status */}
      <Modal
        open={Boolean(selectedProker)}
        onClose={() => setSelectedProker(null)}
        title={selectedProker ? `Riwayat Proposal — ${selectedProker.nama}` : ''}
        subtitle={selectedProker ? `Departemen ${deptMap[selectedProker.id_departemen]?.nama}` : ''}
        maxWidth="max-w-2xl"
      >
        {selectedProker && (
          <div className="space-y-5">
            {historyForSelected.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                Belum ada dokumen proposal yang diajukan untuk program ini.
              </p>
            ) : (
              <>
                <div className="space-y-3">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <History className="h-4 w-4 text-[#1d4e89]" />
                    Riwayat Versi Proposal ({historyForSelected.length})
                  </h4>
                  {historyForSelected.map((prp, idx) => {
                    const isLatest = idx === 0
                    return (
                      <div
                        key={prp.id_proposal}
                        className={`rounded-xl border p-4 ${
                          isLatest ? 'border-[#1d4e89]/40 bg-blue-50/40' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#0f2942] px-2 py-0.5 text-xs font-bold text-amber-300">
                              {prp.versi}
                            </span>
                            <StatusBadge status={prp.status} />
                            {isLatest && (
                              <span className="text-[11px] font-semibold text-[#1d4e89]">(Versi terbaru)</span>
                            )}
                          </div>
                          <span className="text-xs text-slate-500">Diajukan {formatTanggal(prp.tgl_ajuan)}</span>
                        </div>

                        {proposalNotes[prp.id_proposal] && (
                          <p className="mt-2 rounded-lg bg-white/80 p-2.5 text-xs text-slate-700 ring-1 ring-slate-200">
                            <span className="font-semibold text-slate-900">Catatan:</span> {proposalNotes[prp.id_proposal]}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <a
                            href={prp.link_dokumen}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4e89] hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Buka dokumen ({prp.id_proposal})
                          </a>
                        </div>

                        {isLatest && canChangeStatus(selectedProker) && (
                          <div className="mt-4 border-t border-slate-200 pt-3">
                            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-600">
                              Ubah status versi terbaru
                            </label>
                            <input
                              type="text"
                              value={statusNote}
                              onChange={(e) => setStatusNote(e.target.value)}
                              placeholder="Tambahkan catatan revisi / persetujuan..."
                              className="mb-2.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#1d4e89]"
                            />
                            <div className="flex flex-wrap gap-2">
                              {PROPOSAL_STATUSES.map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => updateProposalStatus(prp.id_proposal, st, statusNote)}
                                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                    prp.status === st
                                      ? 'bg-[#0f2942] text-amber-300'
                                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {!canChangeStatus(selectedProker) && (
                  <RestrictedNotice
                    compact
                    message="Perubahan status proposal hanya dapat dilakukan oleh BPI atau Sekdep departemen terkait."
                  />
                )}
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              {permissions.canManageProposal && selectedProker.id_departemen === roleConfig.deptId && (
                <button
                  type="button"
                  onClick={() => {
                    setNewForm({
                      id_proker: selectedProker.id_proker,
                      status: 'Diperiksa',
                      link_dokumen: '',
                      catatan: 'Revisi dokumen telah diunggah.',
                    })
                    setSelectedProker(null)
                    setSubmitModalOpen(true)
                  }}
                  className="rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white hover:bg-[#163a5f]"
                >
                  + Unggah Versi Revisi
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedProker(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Ajukan Proposal */}
      <Modal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        title="Ajukan Proposal Baru"
        subtitle="Sistem otomatis menaikkan nomor versi proposal (v1, v2, dst.)"
      >
        <form onSubmit={handleCreateProposal} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Program Kerja</label>
            <select
              value={newForm.id_proker}
              onChange={(e) => setNewForm({ ...newForm, id_proker: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
            >
              {allowedProkersForSubmit.map((p) => (
                <option key={p.id_proker} value={p.id_proker}>
                  {p.nama} ({deptMap[p.id_departemen]?.singkatan})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Status Awal</label>
            <select
              value={newForm.status}
              onChange={(e) => setNewForm({ ...newForm, status: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#1d4e89]"
            >
              <option value="Penyusunan">Penyusunan</option>
              <option value="Diperiksa">Diperiksa</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Tautan Dokumen (Google Drive)</label>
            <input
              type="url"
              placeholder="https://drive.google.com/bem/..."
              value={newForm.link_dokumen}
              onChange={(e) => setNewForm({ ...newForm, link_dokumen: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Catatan Pengajuan</label>
            <textarea
              rows={2}
              placeholder="Ringkasan perubahan atau catatan untuk pemeriksa..."
              value={newForm.catatan}
              onChange={(e) => setNewForm({ ...newForm, catatan: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[#1d4e89]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSubmitModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-bold text-white hover:bg-[#163a5f]"
            >
              Ajukan Proposal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
