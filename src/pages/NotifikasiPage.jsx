import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Bell, CalendarX, CheckCheck, Clock, MessageSquarePlus } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatTanggal } from '../utils/format'

const FILTERS = ['Semua', 'LPJ Terlambat', 'Tenggat LPJ', 'Proposal Revisi', 'Agenda Bentrok', 'Aspirasi Baru']

function getIcon(jenis) {
  switch (jenis) {
    case 'Agenda Bentrok':
      return CalendarX
    case 'LPJ Terlambat':
    case 'Tenggat LPJ':
      return Clock
    case 'Proposal Revisi':
      return AlertTriangle
    default:
      return MessageSquarePlus
  }
}

export default function NotifikasiPage() {
  const { notifications, unreadCount, readNotifIds, markNotifRead, markAllNotifsRead } = useApp()
  const [filter, setFilter] = useState('Semua')
  const navigate = useNavigate()

  const filtered = filter === 'Semua' ? notifications : notifications.filter((n) => n.jenis === filter)

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#0f2942] sm:text-2xl">Pusat Notifikasi &amp; Pengingat</h1>
          <p className="mt-1 text-sm text-slate-600">
            Dihasilkan otomatis dari data tenggat LPJ, proposal yang perlu revisi, jadwal bentrok, serta aspirasi baru.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotifsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-bold text-amber-300 transition hover:bg-[#163a5f] disabled:bg-slate-200 disabled:text-slate-400"
        >
          <CheckCheck className="h-4 w-4" />
          Tandai semua dibaca ({unreadCount})
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              filter === f
                ? 'bg-[#0f2942] text-amber-300'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            <Bell className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            Tidak ada notifikasi pada kategori ini.
          </div>
        ) : (
          filtered.map((item) => {
            const Icon = getIcon(item.jenis)
            const isRead = readNotifIds.includes(item.id)
            const badgeColor =
              item.level === 'danger'
                ? 'bg-red-100 text-red-700'
                : item.level === 'warning'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-blue-100 text-blue-700'

            return (
              <div
                key={item.id}
                onClick={() => {
                  markNotifRead(item.id)
                  navigate(item.targetRoute)
                }}
                className={`flex cursor-pointer items-start gap-4 rounded-xl border bg-white p-4 shadow-sm transition hover:border-[#1d4e89]/40 hover:shadow ${
                  isRead ? 'border-slate-200 opacity-75' : 'border-amber-300 bg-amber-50/20'
                }`}
              >
                <span className={`mt-0.5 rounded-lg p-2 ${badgeColor}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      {item.jenis}
                    </span>
                    <span className="text-[11px] text-slate-400">{formatTanggal(item.tanggal)}</span>
                    {!isRead && (
                      <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-[#0f2942]">
                        Baru
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#0f2942]">{item.judul}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{item.deskripsi}</p>
                </div>
                <span className="hidden self-center text-xs font-semibold text-[#1d4e89] sm:inline">
                  Buka modul →
                </span>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
