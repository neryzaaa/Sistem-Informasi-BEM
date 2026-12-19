import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { ROLES } from '../utils/rbac'

const DEMO_EMAIL_BY_ROLE = {
  BPI: 'ketua.bem@bakrie.ac.id',
  Kadep: 'kadep.sdm@bakrie.ac.id',
  Sekdep: 'sekdep.sdm@bakrie.ac.id',
  Sekum: 'sekum1.bem@bakrie.ac.id',
  Bendahara: 'bendahara.bem@bakrie.ac.id',
  'Staf/PIC': 'pic.upgrading@bakrie.ac.id',
}

export default function LoginPage() {
  const { roleId, login } = useApp()
  const navigate = useNavigate()

  const [selectedRole, setSelectedRole] = useState(roleId || 'BPI')
  const [email, setEmail] = useState(DEMO_EMAIL_BY_ROLE[roleId || 'BPI'])
  const [password, setPassword] = useState('bem2026')
  const [showPassword, setShowPassword] = useState(false)

  const activeRole = ROLES.find((r) => r.id === selectedRole) || ROLES[0]

  const handleSelectRole = (id) => {
    setSelectedRole(id)
    setEmail(DEMO_EMAIL_BY_ROLE[id] || 'pengurus@bakrie.ac.id')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    login(selectedRole, email)
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#091a2d] via-[#0f2942] to-[#163a5f] p-4 sm:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl lg:grid-cols-12">
        {/* Panel Kiri: Identitas Sistem BEM Universitas Bakrie */}
        <div className="relative flex flex-col justify-between bg-[#0f2942] p-7 text-white sm:p-9 lg:col-span-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-base font-black text-[#0f2942] shadow-lg">
                UB
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight text-white">Sistem Informasi BEM</p>
                <p className="text-xs font-medium text-amber-300">Universitas Bakrie • 2026/2027</p>
              </div>
            </div>

            <h1 className="mt-7 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
              Satu portal terpadu untuk{' '}
              <span className="text-amber-400">monitoring &amp; koordinasi</span> organisasi.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Terintegrasi untuk 7 departemen berdasarkan rancangan Enterprise Information Architecture (TOGAF ADM).
            </p>

            <ul className="mt-7 space-y-3 text-xs text-slate-200 sm:text-sm">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>Pantau progres proker, proposal multi-versi, anggaran, dan alur LPJ</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>Deteksi otomatis jadwal agenda bentrok &amp; pengingat tenggat LPJ</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>Hak akses berbasis peran (RBAC) sesuai jabatan pengurus</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-3.5 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5 font-semibold text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              Mode Prototype Demo Kuliah
            </div>
            <p className="mt-1 leading-relaxed text-slate-300/90">
              Tidak terhubung ke backend/database. Pilih peran yang ingin disimulasikan lalu klik tombol masuk.
            </p>
          </div>
        </div>

        {/* Panel Kanan: Form Login Sederhana + Pilihan Peran */}
        <div className="p-6 sm:p-9 lg:col-span-7">
          <div className="mb-6">
            <h2 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Masuk ke Sistem</h2>
            <p className="mt-1 text-sm text-slate-500">
              Pilih peran pengurus untuk membuka dashboard sesuai hak aksesnya.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Pilihan Peran (Interactive Cards) */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
                <UserCheck className="h-4 w-4 text-[#1d4e89]" />
                Pilih Peran
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROLES.map((role) => {
                  const isActive = selectedRole === role.id
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleSelectRole(role.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition ${
                        isActive
                          ? 'border-[#1d4e89] bg-[#0f2942] text-white shadow-md ring-2 ring-amber-400'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-xs font-extrabold ${isActive ? 'text-amber-300' : 'text-[#0f2942]'}`}>
                          {role.label}
                        </span>
                        {isActive && <span className="h-2 w-2 rounded-full bg-amber-400" />}
                      </div>
                      <p className={`mt-0.5 truncate text-[10px] ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                        {role.jabatan}
                      </p>
                    </button>
                  )
                })}
              </div>

              {/* Deskripsi singkat hak akses peran terpilih */}
              <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950">
                <span className="font-bold">{activeRole.jabatan}:</span> {activeRole.deskripsi}
              </div>
            </div>

            {/* Email & Password Demo */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="login-email" className="mb-1 block text-xs font-bold text-slate-700">
                  Email / Akun Demo
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="text"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@bakrie.ac.id"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-[#1d4e89] focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1 block text-xs font-bold text-slate-700">
                  Kata Sandi <span className="font-normal text-slate-400">(simulasi)</span>
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Kata sandi demo"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-10 text-sm text-slate-800 outline-none focus:border-[#1d4e89] focus:ring-2 focus:ring-blue-100"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d4e89] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#163a5f] focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              <LogIn className="h-4 w-4 text-amber-300" />
              Masuk sebagai {activeRole.label}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              Anda juga tetap dapat mengganti peran langsung dari header setelah masuk ke dashboard.
            </p>
          </form>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-slate-300/80">
        Prototype Tugas Mata Kuliah Arsitektur Sistem Informasi • BEM Universitas Bakrie
      </p>
    </div>
  )
}
