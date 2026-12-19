// Tabel: PROPOSAL(id_proposal, id_proker, versi, status, tgl_ajuan, link_dokumen)
// Status baku: 'Penyusunan' | 'Diperiksa' | 'Perlu Revisi' | 'Disetujui'
export const initialProposal = [
  { id_proposal: 'PRP-01', id_proker: 'PRK-01', versi: 'v1', status: 'Perlu Revisi', tgl_ajuan: '2026-10-20', link_dokumen: 'https://drive.google.com/bem/upgrading-v1' },
  { id_proposal: 'PRP-02', id_proker: 'PRK-01', versi: 'v2', status: 'Disetujui', tgl_ajuan: '2026-10-28', link_dokumen: 'https://drive.google.com/bem/upgrading-v2-final' },
  { id_proposal: 'PRP-03', id_proker: 'PRK-02', versi: 'v1', status: 'Disetujui', tgl_ajuan: '2026-12-01', link_dokumen: 'https://drive.google.com/bem/rtp-v1' },
  { id_proposal: 'PRP-04', id_proker: 'PRK-03', versi: 'v1', status: 'Perlu Revisi', tgl_ajuan: '2026-11-18', link_dokumen: 'https://drive.google.com/bem/research-clinic-v1' },
  { id_proposal: 'PRP-05', id_proker: 'PRK-03', versi: 'v2', status: 'Disetujui', tgl_ajuan: '2026-11-25', link_dokumen: 'https://drive.google.com/bem/research-clinic-v2' },
  { id_proposal: 'PRP-06', id_proker: 'PRK-04', versi: 'v1', status: 'Penyusunan', tgl_ajuan: '2026-12-18', link_dokumen: 'https://drive.google.com/bem/seminar-karier-v1' },
  { id_proposal: 'PRP-07', id_proker: 'PRK-05', versi: 'v1', status: 'Disetujui', tgl_ajuan: '2026-10-25', link_dokumen: 'https://drive.google.com/bem/rebranding-v1' },
  { id_proposal: 'PRP-08', id_proker: 'PRK-06', versi: 'v1', status: 'Diperiksa', tgl_ajuan: '2026-11-28', link_dokumen: 'https://drive.google.com/bem/bascup-v1' },
  { id_proposal: 'PRP-09', id_proker: 'PRK-06', versi: 'v2', status: 'Perlu Revisi', tgl_ajuan: '2026-12-12', link_dokumen: 'https://drive.google.com/bem/bascup-v2' },
  { id_proposal: 'PRP-10', id_proker: 'PRK-07', versi: 'v1', status: 'Disetujui', tgl_ajuan: '2026-10-08', link_dokumen: 'https://drive.google.com/bem/baksos-v1' },
  { id_proposal: 'PRP-11', id_proker: 'PRK-08', versi: 'v1', status: 'Diperiksa', tgl_ajuan: '2026-12-11', link_dokumen: 'https://drive.google.com/bem/kesehatan-mental-v1' },
  { id_proposal: 'PRP-12', id_proker: 'PRK-09', versi: 'v1', status: 'Disetujui', tgl_ajuan: '2026-11-29', link_dokumen: 'https://drive.google.com/bem/forum-aspirasi-v1' },
  { id_proposal: 'PRP-13', id_proker: 'PRK-10', versi: 'v1', status: 'Perlu Revisi', tgl_ajuan: '2026-12-09', link_dokumen: 'https://drive.google.com/bem/market-day-v1' },
  { id_proposal: 'PRP-14', id_proker: 'PRK-10', versi: 'v2', status: 'Diperiksa', tgl_ajuan: '2026-12-16', link_dokumen: 'https://drive.google.com/bem/market-day-v2' },
]

// Catatan revisi pendukung tampilan wireframe (terpisah dari skema inti ERD)
export const initialProposalNotes = {
  'PRP-01': 'Lampirkan daftar peserta magang dan perbaiki estimasi konsumsi.',
  'PRP-02': 'Revisi lengkap dan disetujui BPI serta BIMA.',
  'PRP-04': 'Perjelas kriteria seleksi peserta clinic dan rincian honor narasumber.',
  'PRP-06': 'Draft awal masih melengkapi konfirmasi pembicara alumni.',
  'PRP-08': 'Pemeriksaan awal BPI dan Bendahara untuk RAB.',
  'PRP-09': 'Perlu penyesuaian tanggal pemakaian Student Center agar tidak bentrok dengan agenda KASTRAT.',
  'PRP-11': 'Sedang diperiksa kesesuaian format surat undangan psikolog.',
  'PRP-13': 'Biaya sewa tenda belum menyertakan penawaran pembanding dari dua vendor.',
  'PRP-14': 'Versi revisi vendor sudah dikirim, menunggu verifikasi Bendahara & BPI.',
}
