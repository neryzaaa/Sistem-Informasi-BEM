import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Bell, CalendarX, Clock, MessageSquarePlus } from 'lucide-react'
import { useApp } from '../context/AppContext'

function getNotifIcon(jenis) {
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

export default function NotificationBell() {
  const { notifications, unreadCount, readNotifIds, markNotifRead, markAllNotifsRead } = useApp()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleOpenItem = (item) => {
    markNotifRead(item.id)
    setOpen(false)
    navigate(item.targetRoute)
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-lg p-2 text-slate-200 transition hover:bg-white/10 hover:text-white"
        aria-label="Notifikasi"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950 shadow">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-2xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Notifikasi</h3>
              <p className="text-[11px] text-slate-500">{unreadCount} pengingat belum dibaca</p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotifsRead}
                className="text-xs font-semibold text-[#1d4e89] hover:underline"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div className="scrollbar-thin max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Tidak ada pengingat mendesak untuk peran saat ini.
              </div>
            ) : (
              notifications.slice(0, 6).map((item) => {
                const Icon = getNotifIcon(item.jenis)
                const isRead = readNotifIds.includes(item.id)
                const badgeColor =
                  item.level === 'danger'
                    ? 'bg-red-100 text-red-700'
                    : item.level === 'warning'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-blue-100 text-blue-700'

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenItem(item)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                      isRead ? 'opacity-70' : 'bg-blue-50/35'
                    }`}
                  >
                    <span className={`mt-0.5 rounded-lg p-1.5 ${badgeColor}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-slate-900">{item.judul}</span>
                        {!isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                        {item.deskripsi}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false)
              navigate('/notifikasi')
            }}
            className="block w-full border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-center text-xs font-semibold text-[#1d4e89] transition hover:bg-slate-100"
          >
            Lihat semua notifikasi ({notifications.length})
          </button>
        </div>
      )}
    </div>
  )
}
