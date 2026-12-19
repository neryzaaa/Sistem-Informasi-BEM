import { ShieldAlert } from 'lucide-react'

export default function RestrictedNotice({ title = 'Akses Terbatas Sesuai Peran', message, compact = false }) {
  if (compact) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
        <span>{message}</span>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-5 text-amber-950 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          <p className="mt-1 text-sm text-amber-900/90">{message}</p>
        </div>
      </div>
    </div>
  )
}
