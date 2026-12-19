import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  Archive,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Wallet,
  X,
} from 'lucide-react'
import RoleSwitcher from './RoleSwitcher'
import NotificationBell from './NotificationBell'
import OfficialAccountsModal from './OfficialAccountsModal'
import { useApp } from '../context/AppContext'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/proker', label: 'Proker', icon: ClipboardList },
  { to: '/proposal', label: 'Proposal', icon: FileText },
  { to: '/anggaran', label: 'Anggaran', icon: Wallet },
  { to: '/lpj', label: 'LPJ', icon: CheckCircle2 },
  { to: '/aspirasi', label: 'Aspirasi', icon: MessageSquare },
  { to: '/agenda', label: 'Agenda', icon: CalendarDays },
  { to: '/dokumen-aset', label: 'Dokumen & Aset', icon: Archive },
]

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/proker': 'Program Kerja',
  '/proposal': 'Proposal & LPJ',
  '/anggaran': 'Anggaran',
  '/lpj': 'LPJ',
  '/aspirasi': 'Aspirasi',
  '/agenda': 'Agenda',
  '/notifikasi': 'Notifikasi',
  '/dokumen-aset': 'Dokumen & Aset',
}

export default function Layout({ children }) {
  const { roleConfig, permissions, logout, toast } = useApp()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountsModalOpen, setAccountsModalOpen] = useState(false)
  const location = useLocation()
  const currentTitle = PAGE_TITLES[location.pathname] || 'Sistem BEM'

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f6fa]">
      {/* Header Navy Blue (mengikuti wireframe + aksen kuning/amber Universitas Bakrie) */}
      <header className="sticky top-0 z-40 border-b-2 border-amber-500 bg-[#0f2942] text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 lg:hidden"
              aria-label="Toggle navigasi"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <NavLink to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-sm font-black text-[#0f2942] shadow">
                UB
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1.5 text-sm font-extrabold tracking-tight sm:text-base">
                  <span>Sistem BEM</span>
                  <span className="hidden text-amber-400 sm:inline">|</span>
                  <span className="hidden text-amber-300 sm:inline">{currentTitle}</span>
                </div>
                <p className="hidden text-[10px] font-medium tracking-wide text-slate-300 sm:block">
                  Universitas Bakrie • Periode 2026/2027
                </p>
              </div>
            </NavLink>
          </div>

          {/* Navigasi Desktop */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Menu utama">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-white/15 text-amber-300 shadow-inner ring-1 ring-amber-400/40'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Aksi kanan: Akun Resmi (BPI), Lonceng Notifikasi, Dropdown Masuk sebagai */}
          <div className="flex items-center gap-2">
            {permissions.canManageAccounts && (
              <button
                type="button"
                onClick={() => setAccountsModalOpen(true)}
                className="hidden items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25 xl:inline-flex"
                title="Kelola akun resmi BEM (khusus BPI)"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Akun Resmi
              </button>
            )}
            <NotificationBell />
            <RoleSwitcher />
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 p-2 text-xs font-semibold text-slate-200 transition hover:bg-red-500/20 hover:text-red-200"
              title="Keluar ke halaman login"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sub-bar identitas peran aktif (membantu demo kuliah) */}
        <div className="border-t border-white/10 bg-[#091a2d]/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] text-slate-300 sm:px-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 font-semibold text-amber-300">
                Peran Aktif: {roleConfig.label}
              </span>
              <span className="text-slate-400">•</span>
              <span>{roleConfig.jabatan}</span>
              <span className="hidden text-slate-400 md:inline">•</span>
              <span className="hidden text-slate-300/90 md:inline">{permissions.scopeNote}</span>
            </div>
            {permissions.canManageAccounts && (
              <button
                type="button"
                onClick={() => setAccountsModalOpen(true)}
                className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:underline xl:hidden"
              >
                <KeyRound className="h-3 w-3" />
                Kelola Akun Resmi
              </button>
            )}
          </div>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <nav className="border-t border-white/10 bg-[#0c2238] px-4 py-3 lg:hidden" aria-label="Menu seluler">
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      isActive ? 'bg-amber-500 text-[#0f2942]' : 'bg-white/5 text-slate-200 hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Konten Utama */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>

      {/* Footer ringan */}
      <footer className="border-t border-slate-200 bg-white/80 py-3.5 text-center text-xs text-slate-500">
        Prototype demo tugas kuliah • Sistem Informasi BEM Universitas Bakrie (2026/2027) • Data lokal sementara di state browser
      </footer>

      {/* Toast notifikasi aksi */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#0f2942] px-4 py-3 text-xs font-semibold text-white shadow-xl"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Modal Kelola Akun Resmi (khusus BPI) */}
      <OfficialAccountsModal open={accountsModalOpen} onClose={() => setAccountsModalOpen(false)} />
    </div>
  )
}
