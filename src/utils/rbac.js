// Matriks hak akses berbasis peran (RBAC) mengikuti Tabel 6.1 Laporan EIA & ketentuan demo
export const ROLES = [
  {
    id: 'BPI',
    label: 'BPI',
    jabatan: 'Ketua BEM (BPI)',
    userId: 'PGR-01',
    deptId: null,
    picProkerIds: [],
    deskripsi: 'Lihat semua data lintas departemen, tugaskan aspirasi, dan kelola akun resmi BEM.',
  },
  {
    id: 'Kadep',
    label: 'Kadep',
    jabatan: 'Kepala Departemen SDM',
    userId: 'PGR-06',
    deptId: 'DEPT-01',
    picProkerIds: [],
    deskripsi: 'Pantau progres departemen sendiri serta kelola aset dan dokumen departemen SDM.',
  },
  {
    id: 'Sekdep',
    label: 'Sekdep',
    jabatan: 'Sekretaris Departemen SDM',
    userId: 'PGR-07',
    deptId: 'DEPT-01',
    picProkerIds: [],
    deskripsi: 'Kelola proposal & surat departemen SDM serta susun LPJ departemen.',
  },
  {
    id: 'Sekum',
    label: 'Sekum',
    jabatan: 'Sekretaris Umum 1 (BPI)',
    userId: 'PGR-03',
    deptId: null,
    picProkerIds: [],
    deskripsi: 'Periksa, revisi, dan teruskan LPJ ke Senat/BIMA serta pantau administrasi & serah terima.',
  },
  {
    id: 'Bendahara',
    label: 'Bendahara',
    jabatan: 'Bendahara Umum (BPI)',
    userId: 'PGR-05',
    deptId: null,
    picProkerIds: [],
    deskripsi: 'Kelola rencana dan realisasi anggaran seluruh proker; lihat proposal & bagian keuangan LPJ.',
  },
  {
    id: 'Staf/PIC',
    label: 'Staf/PIC',
    jabatan: 'Staf SDM (PIC Upgrading)',
    userId: 'PGR-08',
    deptId: 'DEPT-01',
    picProkerIds: ['PRK-01'],
    deskripsi: 'Hanya melihat dan memperbarui program kerja serta dokumen yang dipegang sendiri (Upgrading & Kaderisasi).',
  },
]

export function getRoleConfig(roleId) {
  return ROLES.find((r) => r.id === roleId) || ROLES[0]
}

export function getPermissions(roleId) {
  switch (roleId) {
    case 'BPI':
      return {
        canManageAccounts: true,
        canViewAllProker: true,
        canEditProker: false,
        canAddProker: false,
        canViewAllProposal: true,
        canManageProposal: false,
        canReviewProposal: true,
        canViewAnggaran: true,
        canManageAnggaran: false,
        canViewLpj: true,
        canDraftLpj: false,
        canReviewLpj: false,
        canManageAspirasi: true,
        canViewAllAssets: true,
        canManageAssets: false,
        canToggleChecklist: true,
        canViewAgenda: true,
        canAddAgenda: true,
        scopeNote: 'Mode pengawasan penuh BPI (kelola akun resmi & penugasan aspirasi aktif).',
      }
    case 'Kadep':
      return {
        canManageAccounts: false,
        canViewAllProker: false,
        canEditProker: true,
        canAddProker: true,
        canViewAllProposal: false,
        canManageProposal: false,
        canReviewProposal: false,
        canViewAnggaran: true,
        canManageAnggaran: false,
        canViewLpj: true,
        canDraftLpj: false,
        canReviewLpj: false,
        canManageAspirasi: false,
        canViewAllAssets: false,
        canManageAssets: true,
        canToggleChecklist: true,
        canViewAgenda: true,
        canAddAgenda: true,
        scopeNote: 'Akses difokuskan pada Departemen SDM (kelola proker & aset departemen sendiri).',
      }
    case 'Sekdep':
      return {
        canManageAccounts: false,
        canViewAllProker: false,
        canEditProker: false,
        canAddProker: false,
        canViewAllProposal: false,
        canManageProposal: true,
        canReviewProposal: false,
        canViewAnggaran: false,
        canManageAnggaran: false,
        canViewLpj: true,
        canDraftLpj: true,
        canReviewLpj: false,
        canManageAspirasi: false,
        canViewAllAssets: true,
        canManageAssets: false,
        canToggleChecklist: false,
        canViewAgenda: true,
        canAddAgenda: true,
        scopeNote: 'Sekdep mengelola proposal/surat dan menyusun LPJ Departemen SDM.',
      }
    case 'Sekum':
      return {
        canManageAccounts: false,
        canViewAllProker: true,
        canEditProker: false,
        canAddProker: false,
        canViewAllProposal: true,
        canManageProposal: false,
        canReviewProposal: false,
        canViewAnggaran: false,
        canManageAnggaran: false,
        canViewLpj: true,
        canDraftLpj: false,
        canReviewLpj: true,
        canManageAspirasi: false,
        canViewAllAssets: true,
        canManageAssets: false,
        canToggleChecklist: true,
        canViewAgenda: true,
        canAddAgenda: true,
        scopeNote: 'Sekum memeriksa LPJ seluruh departemen dan memantau arsip serah terima.',
      }
    case 'Bendahara':
      return {
        canManageAccounts: false,
        canViewAllProker: false,
        canEditProker: false,
        canAddProker: false,
        canViewAllProposal: true,
        canManageProposal: false,
        canReviewProposal: false,
        canViewAnggaran: true,
        canManageAnggaran: true,
        canViewLpj: true,
        canDraftLpj: false,
        canReviewLpj: false,
        canManageAspirasi: false,
        canViewAllAssets: false,
        canManageAssets: false,
        canToggleChecklist: false,
        canViewAgenda: true,
        canAddAgenda: false,
        scopeNote: 'Bendahara mengelola anggaran & keuangan serta memantau bagian dana proposal/LPJ.',
      }
    case 'Staf/PIC':
      return {
        canManageAccounts: false,
        canViewAllProker: false,
        canEditProker: true,
        canAddProker: false,
        canViewAllProposal: false,
        canManageProposal: false,
        canReviewProposal: false,
        canViewAnggaran: false,
        canManageAnggaran: false,
        canViewLpj: false,
        canDraftLpj: false,
        canReviewLpj: false,
        canManageAspirasi: false,
        canViewAllAssets: false,
        canManageAssets: false,
        canToggleChecklist: false,
        canViewAgenda: true,
        canAddAgenda: false,
        scopeNote: 'Staf/PIC hanya melihat dan memperbarui proker serta dokumen yang dipegangnya sendiri.',
      }
    default:
      return getPermissions('BPI')
  }
}

export function canViewProker(roleId, proker) {
  const role = getRoleConfig(roleId)
  if (!proker) return false
  if (roleId === 'BPI' || roleId === 'Sekum' || roleId === 'Bendahara') return true
  if (roleId === 'Kadep' || roleId === 'Sekdep') return proker.id_departemen === role.deptId
  if (roleId === 'Staf/PIC') return role.picProkerIds.includes(proker.id_proker)
  return false
}
