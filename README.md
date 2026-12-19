# SatuBEM

Prototipe sistem informasi Badan Eksekutif Mahasiswa (BEM) Universitas Bakrie. Dibuat sebagai bagian dari tugas akhir Arsitektur Sistem Informasi, berdasarkan rancangan Enterprise Information Architecture dengan TOGAF ADM fase A sampai E.

Satu tempat untuk program kerja, proposal, anggaran, LPJ, dan aspirasi mahasiswa.

> Ini prototipe untuk demo. Data yang tampil adalah data contoh, tidak ada backend atau database, dan belum diuji ke pengguna.

## Latar belakang

Informasi BEM masih tersebar di Google Drive, Docs, Sheets, dan WhatsApp. Prototipe ini menunjukkan bagaimana informasi tersebut bisa dikumpulkan dalam satu sistem dengan hak akses sesuai peran.

## Fitur

- **Dashboard** untuk BPI: ringkasan proker, proposal, anggaran, LPJ, dan aspirasi
- **Program Kerja**: status, progres, dan kendala
- **Proposal**: status baku dan riwayat versi
- **Anggaran**: rencana, realisasi, dan sisa dana
- **LPJ**: alur Sekdep, Sekum, Senat, BIMA, lengkap dengan tenggat
- **Aspirasi**: kirim aspirasi dan lacak tindak lanjutnya
- **Agenda**: kalender bersama dan peringatan jadwal bentrok
- **Notifikasi**: pengingat tenggat dan proses yang tertunda
- **Dokumen dan Aset**: aset per departemen dan daftar periksa serah terima

## Peran dan hak akses

Aplikasi memakai RBAC. Menu dan tombol aksi menyesuaikan peran: BPI, Kadep, Sekdep, Sekum, Bendahara, dan Staf/PIC. Peran bisa diganti lewat pemilih peran di bagian atas aplikasi.

## Teknologi

React, Vite, dan Tailwind CSS. Data contoh disimpan di folder `src/data`.

## Cara menjalankan

Pastikan Node.js (versi LTS) sudah terpasang, lalu:

```bash
git clone https://github.com/neryzaaa/Sistem-Informasi-BEM.git
cd Sistem-Informasi-BEM
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

## Struktur folder

```
src/
  components/   komponen yang dipakai bersama
  context/      state aplikasi
  data/         data contoh sesuai ERD
  pages/        halaman tiap modul
  utils/        fungsi bantu, aturan hak akses, notifikasi
```

## Tangkapan layar

(tambahkan screenshot dashboard, aspirasi, dan LPJ di sini)

## Pengembang

Kelompok ____, Program Studi Sistem Informasi, Universitas Bakrie, 2026.