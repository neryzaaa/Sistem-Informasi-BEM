import { createContext, useContext, useMemo, useState } from 'react'
import { initialDepartemen } from '../data/departemen'
import { initialPengurus } from '../data/pengurus'
import { initialProgramKerja } from '../data/programKerja'
import { initialProposal, initialProposalNotes } from '../data/proposal'
import { initialAnggaran } from '../data/anggaran'
import { initialLpj, initialLpjNotes } from '../data/lpj'
import { initialAgenda } from '../data/agenda'
import { initialAspirasi } from '../data/aspirasi'
import { initialAsetDokumen } from '../data/asetDokumen'
import { initialSerahTerima } from '../data/serahTerima'
import { initialAkunResmi } from '../data/akunResmi'
import { DEMO_TODAY } from '../utils/format'
import { buildNotifications } from '../utils/notifications'
import { getPermissions, getRoleConfig } from '../utils/rbac'

const AppContext = createContext(null)

function nextId(prefix, list, key) {
  const maxNum = list.reduce((max, item) => {
    const n = parseInt(String(item[key] || '').replace(/\D/g, ''), 10)
    return Number.isNaN(n) ? max : Math.max(max, n)
  }, 0)
  return `${prefix}-${String(maxNum + 1).padStart(2, '0')}`
}

export function AppProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [roleId, setRoleId] = useState('BPI')
  const [currentUserEmail, setCurrentUserEmail] = useState('ketua.bem@bakrie.ac.id')

  // 9 Entitas sesuai ERD
  const [departemen] = useState(initialDepartemen)
  const [pengurus] = useState(initialPengurus)
  const [programKerja, setProgramKerja] = useState(initialProgramKerja)
  const [proposals, setProposals] = useState(initialProposal)
  const [proposalNotes, setProposalNotes] = useState(initialProposalNotes)
  const [anggaran, setAnggaran] = useState(initialAnggaran)
  const [lpjs, setLpjs] = useState(initialLpj)
  const [lpjNotes, setLpjNotes] = useState(initialLpjNotes)
  const [agendas, setAgendas] = useState(initialAgenda)
  const [aspirasi, setAspirasi] = useState(initialAspirasi)
  const [asetDokumen, setAsetDokumen] = useState(initialAsetDokumen)

  // Data pendukung UI
  const [serahTerima, setSerahTerima] = useState(initialSerahTerima)
  const [akunResmi, setAkunResmi] = useState(initialAkunResmi)
  const [readNotifIds, setReadNotifIds] = useState([])
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev))
    }, 3000)
  }

  const roleConfig = useMemo(() => getRoleConfig(roleId), [roleId])
  const permissions = useMemo(() => getPermissions(roleId), [roleId])

  const deptMap = useMemo(
    () => Object.fromEntries(departemen.map((d) => [d.id_departemen, d])),
    [departemen],
  )
  const pengurusMap = useMemo(
    () => Object.fromEntries(pengurus.map((p) => [p.id_pengurus, p])),
    [pengurus],
  )
  const prokerMap = useMemo(
    () => Object.fromEntries(programKerja.map((p) => [p.id_proker, p])),
    [programKerja],
  )

  // Notifikasi otomatis difilter sesuai peran
  const allNotifications = useMemo(
    () => buildNotifications({ departemen, programKerja, proposals, lpjs, agendas, aspirasi }),
    [departemen, programKerja, proposals, lpjs, agendas, aspirasi],
  )

  const notifications = useMemo(() => {
    if (roleId === 'BPI' || roleId === 'Sekum') return allNotifications
    if (roleId === 'Kadep' || roleId === 'Sekdep') {
      return allNotifications.filter(
        (n) => !n.id_departemen || n.id_departemen === roleConfig.deptId || n.jenis === 'Agenda Bentrok',
      )
    }
    if (roleId === 'Bendahara') {
      return allNotifications.filter((n) => n.jenis === 'Proposal Revisi' || n.jenis === 'Agenda Bentrok')
    }
    if (roleId === 'Staf/PIC') {
      return allNotifications.filter(
        (n) => (n.id_proker && roleConfig.picProkerIds.includes(n.id_proker)) || n.jenis === 'Agenda Bentrok',
      )
    }
    return allNotifications
  }, [allNotifications, roleId, roleConfig])

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readNotifIds.includes(n.id)).length,
    [notifications, readNotifIds],
  )

  const markNotifRead = (id) => {
    setReadNotifIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const markAllNotifsRead = () => {
    setReadNotifIds((prev) => Array.from(new Set([...prev, ...notifications.map((n) => n.id)])))
  }

  // CRUD: PROGRAM_KERJA
  const addProker = (data) => {
    const newItem = {
      id_proker: nextId('PRK', programKerja, 'id_proker'),
      id_departemen: data.id_departemen,
      id_pic: data.id_pic,
      nama: data.nama.trim(),
      tujuan: data.tujuan.trim(),
      tgl_mulai: data.tgl_mulai,
      tgl_selesai: data.tgl_selesai,
      status: data.status || 'Belum Mulai',
      progres: Number(data.progres) || 0,
      kendala: data.kendala?.trim() || '',
    }
    setProgramKerja((prev) => [newItem, ...prev])
    showToast(`Program kerja "${newItem.nama}" berhasil ditambahkan.`)
    return newItem
  }

  const updateProker = (id_proker, updates) => {
    setProgramKerja((prev) =>
      prev.map((p) =>
        p.id_proker === id_proker
          ? {
              ...p,
              ...updates,
              progres: updates.progres !== undefined ? Math.min(100, Math.max(0, Number(updates.progres))) : p.progres,
            }
          : p,
      ),
    )
    showToast('Data program kerja berhasil diperbarui.')
  }

  // CRUD: PROPOSAL
  const addProposal = ({ id_proker, link_dokumen, status = 'Penyusunan', catatan = '' }) => {
    const existingForProker = proposals.filter((p) => p.id_proker === id_proker)
    const maxV = existingForProker.reduce((m, p) => {
      const n = parseInt(String(p.versi).replace(/\D/g, ''), 10) || 1
      return Math.max(m, n)
    }, 0)
    const newItem = {
      id_proposal: nextId('PRP', proposals, 'id_proposal'),
      id_proker,
      versi: `v${maxV + 1}`,
      status,
      tgl_ajuan: DEMO_TODAY,
      link_dokumen: link_dokumen?.trim() || `https://drive.google.com/bem/${id_proker.toLowerCase()}-v${maxV + 1}`,
    }
    setProposals((prev) => [...prev, newItem])
    if (catatan.trim()) {
      setProposalNotes((prev) => ({ ...prev, [newItem.id_proposal]: catatan.trim() }))
    }
    showToast(`Proposal ${newItem.versi} berhasil diajukan.`)
    return newItem
  }

  const updateProposalStatus = (id_proposal, status, catatan) => {
    setProposals((prev) => prev.map((p) => (p.id_proposal === id_proposal ? { ...p, status } : p)))
    if (catatan !== undefined) {
      setProposalNotes((prev) => ({ ...prev, [id_proposal]: catatan.trim() }))
    }
    showToast(`Status proposal diperbarui menjadi "${status}".`)
  }

  // CRUD: ANGGARAN
  const upsertAnggaran = ({ id_anggaran, id_proker, jumlah_rencana, jumlah_realisasi }) => {
    if (id_anggaran) {
      setAnggaran((prev) =>
        prev.map((a) =>
          a.id_anggaran === id_anggaran
            ? {
                ...a,
                jumlah_rencana: Number(jumlah_rencana) || 0,
                jumlah_realisasi: Number(jumlah_realisasi) || 0,
                tgl_catat: DEMO_TODAY,
              }
            : a,
        ),
      )
      showToast('Data anggaran berhasil diperbarui.')
    } else {
      const newItem = {
        id_anggaran: nextId('ANG', anggaran, 'id_anggaran'),
        id_proker,
        jumlah_rencana: Number(jumlah_rencana) || 0,
        jumlah_realisasi: Number(jumlah_realisasi) || 0,
        tgl_catat: DEMO_TODAY,
      }
      setAnggaran((prev) => [...prev, newItem])
      showToast('Catatan anggaran baru berhasil ditambahkan.')
    }
  }

  // CRUD: LPJ
  const updateLpjStatus = (id_lpj, status, note) => {
    setLpjs((prev) =>
      prev.map((l) => {
        if (l.id_lpj !== id_lpj) return l
        return {
          ...l,
          status,
          tgl_kirim_senat:
            status === 'Dikirim ke Senat' && !l.tgl_kirim_senat ? DEMO_TODAY : l.tgl_kirim_senat,
          tgl_selesai: status === 'Selesai' ? DEMO_TODAY : null,
        }
      }),
    )
    if (note !== undefined) {
      setLpjNotes((prev) => ({ ...prev, [id_lpj]: note.trim() }))
    }
    showToast(`Status LPJ diperbarui menjadi "${status}".`)
  }

  // CRUD: AGENDA
  const addAgenda = ({ id_proker, tanggal, lokasi, pihak_terkait }) => {
    const newItem = {
      id_agenda: nextId('AGD', agendas, 'id_agenda'),
      id_proker,
      tanggal,
      lokasi: lokasi.trim(),
      pihak_terkait: pihak_terkait.trim(),
    }
    setAgendas((prev) => [...prev, newItem])
    showToast('Agenda kegiatan baru ditambahkan ke kalender bersama.')
    return newItem
  }

  // CRUD: ASPIRASI
  const addAspirasi = ({ id_departemen, kategori, isi }) => {
    const newItem = {
      id_aspirasi: nextId('ASP', aspirasi, 'id_aspirasi'),
      id_departemen,
      kategori: kategori.trim(),
      isi: isi.trim(),
      tgl_masuk: DEMO_TODAY,
      status: 'Masuk',
      tindak_lanjut: '',
    }
    setAspirasi((prev) => [newItem, ...prev])
    showToast('Aspirasi mahasiswa berhasil dikirim.')
    return newItem
  }

  const updateAspirasi = (id_aspirasi, updates) => {
    setAspirasi((prev) => prev.map((a) => (a.id_aspirasi === id_aspirasi ? { ...a, ...updates } : a)))
    showToast('Tindak lanjut aspirasi berhasil disimpan.')
  }

  // CRUD: ASET_DOKUMEN
  const addAsetDokumen = ({ id_departemen, jenis, nama, periode, lokasi_simpan }) => {
    const newItem = {
      id_aset: nextId('AST', asetDokumen, 'id_aset'),
      id_departemen,
      jenis,
      nama: nama.trim(),
      periode,
      lokasi_simpan: lokasi_simpan.trim(),
    }
    setAsetDokumen((prev) => [newItem, ...prev])
    showToast('Aset/dokumen baru berhasil ditambahkan.')
    return newItem
  }

  const updateAsetDokumen = (id_aset, updates) => {
    setAsetDokumen((prev) => prev.map((a) => (a.id_aset === id_aset ? { ...a, ...updates } : a)))
    showToast('Aset/dokumen berhasil diperbarui.')
  }

  // Checklist Serah Terima
  const toggleSerahTerima = (id) => {
    setSerahTerima((prev) => prev.map((item) => (item.id === id ? { ...item, selesai: !item.selesai } : item)))
  }

  // Kelola Akun Resmi (khusus BPI)
  const addAkunResmi = ({ nama, identitas, pengelola, keamanan }) => {
    const newItem = {
      id: nextId('AKN', akunResmi, 'id'),
      nama: nama.trim(),
      identitas: identitas.trim(),
      pengelola: pengelola.trim(),
      keamanan: keamanan || 'MFA Aktif',
      diperbarui: DEMO_TODAY,
    }
    setAkunResmi((prev) => [...prev, newItem])
    showToast('Akun resmi BEM berhasil ditambahkan.')
  }

  const updateAkunResmi = (id, updates) => {
    setAkunResmi((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates, diperbarui: DEMO_TODAY } : a)),
    )
    showToast('Pengaturan akun resmi diperbarui.')
  }

  const login = (selectedRoleId, email) => {
    const cfg = getRoleConfig(selectedRoleId)
    setRoleId(cfg.id)
    if (email && email.trim()) setCurrentUserEmail(email.trim())
    setIsAuthenticated(true)
    showToast(`Selamat datang, ${cfg.jabatan}.`)
  }

  const logout = () => {
    setIsAuthenticated(false)
    showToast('Anda telah keluar dari sesi demo.')
  }

  const value = {
    isAuthenticated,
    currentUserEmail,
    login,
    logout,
    roleId,
    setRoleId,
    roleConfig,
    permissions,
    departemen,
    deptMap,
    pengurus,
    pengurusMap,
    programKerja,
    prokerMap,
    addProker,
    updateProker,
    proposals,
    proposalNotes,
    addProposal,
    updateProposalStatus,
    anggaran,
    upsertAnggaran,
    lpjs,
    lpjNotes,
    updateLpjStatus,
    agendas,
    addAgenda,
    aspirasi,
    addAspirasi,
    updateAspirasi,
    asetDokumen,
    addAsetDokumen,
    updateAsetDokumen,
    serahTerima,
    toggleSerahTerima,
    akunResmi,
    addAkunResmi,
    updateAkunResmi,
    notifications,
    unreadCount,
    readNotifIds,
    markNotifRead,
    markAllNotifsRead,
    toast,
    showToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider')
  return ctx
}
