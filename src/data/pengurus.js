// Tabel: PENGURUS(id_pengurus, id_departemen, nama, jabatan, tipe, kontak, status_aktif)
// tipe: 'inti' | 'staf' | 'magang'
export const initialPengurus = [
  // BPI & Sekum (2 orang membagi departemen sesuai laporan EIA)
  { id_pengurus: 'PGR-01', id_departemen: 'DEPT-01', nama: 'Raka Pratama', jabatan: 'Ketua BEM (BPI)', tipe: 'inti', kontak: '0812-8801-1001', status_aktif: true },
  { id_pengurus: 'PGR-02', id_departemen: 'DEPT-02', nama: 'Nadia Safira', jabatan: 'Wakil Ketua BEM (BPI)', tipe: 'inti', kontak: '0812-8801-1002', status_aktif: true },
  { id_pengurus: 'PGR-03', id_departemen: 'DEPT-01', nama: 'Salsabila Putri', jabatan: 'Sekretaris Umum 1 (BPI)', tipe: 'inti', kontak: '0812-8801-1003', status_aktif: true },
  { id_pengurus: 'PGR-04', id_departemen: 'DEPT-05', nama: 'Fajar Hidayat', jabatan: 'Sekretaris Umum 2 (BPI)', tipe: 'inti', kontak: '0812-8801-1004', status_aktif: true },
  { id_pengurus: 'PGR-05', id_departemen: 'DEPT-07', nama: 'Clara Wijaya', jabatan: 'Bendahara Umum (BPI)', tipe: 'inti', kontak: '0812-8801-1005', status_aktif: true },

  // SDM (DEPT-01)
  { id_pengurus: 'PGR-06', id_departemen: 'DEPT-01', nama: 'Dimas Arya Nugroho', jabatan: 'Kepala Departemen SDM', tipe: 'inti', kontak: '0813-4402-2001', status_aktif: true },
  { id_pengurus: 'PGR-07', id_departemen: 'DEPT-01', nama: 'Tiara Rahmawati', jabatan: 'Sekretaris Departemen SDM', tipe: 'inti', kontak: '0813-4402-2002', status_aktif: true },
  { id_pengurus: 'PGR-08', id_departemen: 'DEPT-01', nama: 'Bima Saputra', jabatan: 'Staf SDM', tipe: 'staf', kontak: '0813-4402-2003', status_aktif: true },

  // PPP (DEPT-02)
  { id_pengurus: 'PGR-09', id_departemen: 'DEPT-02', nama: 'Aulia Rahman', jabatan: 'Kepala Departemen PPP', tipe: 'inti', kontak: '0813-4402-2004', status_aktif: true },
  { id_pengurus: 'PGR-10', id_departemen: 'DEPT-02', nama: 'Dinda Permata', jabatan: 'Sekretaris Departemen PPP', tipe: 'inti', kontak: '0813-4402-2005', status_aktif: true },
  { id_pengurus: 'PGR-11', id_departemen: 'DEPT-02', nama: 'Reza Mahendra', jabatan: 'Staf PPP', tipe: 'staf', kontak: '0813-4402-2006', status_aktif: true },

  // KOMINFO (DEPT-03)
  { id_pengurus: 'PGR-12', id_departemen: 'DEPT-03', nama: 'Kevin Jonathan', jabatan: 'Kepala Departemen KOMINFO', tipe: 'inti', kontak: '0813-4402-2007', status_aktif: true },
  { id_pengurus: 'PGR-13', id_departemen: 'DEPT-03', nama: 'Intan Maharani', jabatan: 'Sekretaris Departemen KOMINFO', tipe: 'inti', kontak: '0813-4402-2008', status_aktif: true },
  { id_pengurus: 'PGR-14', id_departemen: 'DEPT-03', nama: 'Gilang Ramadhan', jabatan: 'Magang KOMINFO', tipe: 'magang', kontak: '0813-4402-2009', status_aktif: true },

  // PEMIKAT (DEPT-04)
  { id_pengurus: 'PGR-15', id_departemen: 'DEPT-04', nama: 'Yusuf Al-Farizi', jabatan: 'Kepala Departemen PEMIKAT', tipe: 'inti', kontak: '0813-4402-2010', status_aktif: true },
  { id_pengurus: 'PGR-16', id_departemen: 'DEPT-04', nama: 'Putri Azzahra', jabatan: 'Sekretaris Departemen PEMIKAT', tipe: 'inti', kontak: '0813-4402-2011', status_aktif: true },

  // KESMA (DEPT-05)
  { id_pengurus: 'PGR-17', id_departemen: 'DEPT-05', nama: 'Hana Kartika', jabatan: 'Kepala Departemen KESMA', tipe: 'inti', kontak: '0813-4402-2012', status_aktif: true },
  { id_pengurus: 'PGR-18', id_departemen: 'DEPT-05', nama: 'Farhan Malik', jabatan: 'Staf KESMA', tipe: 'staf', kontak: '0813-4402-2013', status_aktif: true },

  // KASTRAT (DEPT-06)
  { id_pengurus: 'PGR-19', id_departemen: 'DEPT-06', nama: 'Bagas Prakoso', jabatan: 'Kepala Departemen KASTRAT', tipe: 'inti', kontak: '0813-4402-2014', status_aktif: true },

  // KWU (DEPT-07)
  { id_pengurus: 'PGR-20', id_departemen: 'DEPT-07', nama: 'Mutiara Lestari', jabatan: 'Kepala Departemen KWU', tipe: 'inti', kontak: '0813-4402-2015', status_aktif: true },
]
