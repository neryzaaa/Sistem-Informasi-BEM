import { UserCheck } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { ROLES } from '../utils/rbac'

export default function RoleSwitcher() {
  const { roleId, setRoleId, roleConfig } = useApp()

  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-white">
      <UserCheck className="hidden h-4 w-4 shrink-0 text-amber-400 sm:block" />
      <label htmlFor="role-switcher" className="hidden text-xs font-medium text-slate-200 md:inline">
        Masuk sebagai
      </label>
      <select
        id="role-switcher"
        value={roleId}
        onChange={(e) => setRoleId(e.target.value)}
        aria-label="Masuk sebagai"
        title={roleConfig.deskripsi}
        className="rounded-md bg-[#091a2d] px-2 py-1 text-xs font-semibold text-amber-300 outline-none ring-1 ring-white/15 focus:ring-amber-400"
      >
        {ROLES.map((r) => (
          <option key={r.id} value={r.id} className="bg-[#0f2942] text-white">
            {r.label}
          </option>
        ))}
      </select>
    </div>
  )
}
