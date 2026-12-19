import { useState } from 'react'
import { KeyRound, Plus, ShieldCheck } from 'lucide-react'
import Modal from './Modal'
import { useApp } from '../context/AppContext'
import { formatTanggal } from '../utils/format'

export default function OfficialAccountsModal({ open, onClose }) {
  const { akunResmi, addAkunResmi, updateAkunResmi } = useApp()
  const [nama, setNama] = useState('')
  const [identitas, setIdentitas] = useState('')
  const [pengelola, setPengelola] = useState('BPI')
  const [keamanan, setKeamanan] = useState('MFA Aktif')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!nama.trim() || !identitas.trim()) return
    addAkunResmi({ nama, identitas, pengelola, keamanan })
    setNama('')
    setIdentitas('')
    setPengelola('BPI')
    setKeamanan('MFA Aktif')
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Kelola Akun Resmi BEM Universitas Bakrie"
      subtitle="Akses khusus BPI sesuai matriks RBAC Laporan EIA (Tabel 6.1)"
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5">
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5">Akun</th>
                <th className="px-3.5 py-2.5">Identitas / Email</th>
                <th className="px-3.5 py-2.5">Pengelola</th>
                <th className="px-3.5 py-2.5">Keamanan</th>
                <th className="px-3.5 py-2.5">Diperbarui</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {akunResmi.map((akun) => (
                <tr key={akun.id} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <KeyRound className="h-3.5 w-3.5 text-[#1d4e89]" />
                      {akun.nama}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-xs text-slate-700">{akun.identitas}</td>
                  <td className="px-3.5 py-2.5 text-xs text-slate-700">{akun.pengelola}</td>
                  <td className="px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateAkunResmi(akun.id, {
                          keamanan: akun.keamanan === 'MFA Aktif' ? 'Tinjauan Berkala' : 'MFA Aktif',
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        akun.keamanan === 'MFA Aktif'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {akun.keamanan}
                    </button>
                  </td>
                  <td className="px-3.5 py-2.5 text-xs text-slate-500">{formatTanggal(akun.diperbarui)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
            <Plus className="h-4 w-4 text-[#1d4e89]" />
            Tambah Akun Resmi Baru
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Nama akun (mis. TikTok Resmi BEM)"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#1d4e89] focus:ring-2 focus:ring-blue-100"
              required
            />
            <input
              type="text"
              placeholder="Email / handle akun"
              value={identitas}
              onChange={(e) => setIdentitas(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#1d4e89] focus:ring-2 focus:ring-blue-100"
              required
            />
            <input
              type="text"
              placeholder="Pengelola"
              value={pengelola}
              onChange={(e) => setPengelola(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#1d4e89] focus:ring-2 focus:ring-blue-100"
            />
            <select
              value={keamanan}
              onChange={(e) => setKeamanan(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#1d4e89]"
            >
              <option value="MFA Aktif">MFA Aktif</option>
              <option value="Tinjauan Berkala">Tinjauan Berkala</option>
            </select>
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-[#1d4e89] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#163a5f]"
            >
              Simpan Akun Resmi
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
