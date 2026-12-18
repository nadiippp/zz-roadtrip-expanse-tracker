# ZZ Roadtrip Expanse Tracker

Aplikasi web full-stack mobile-first untuk mencatat dan memantau pengeluaran road trip bersama 5 keluarga pada rute **Pekanbaru ke Cibubur** (Pekanbaru, Jambi, Palembang, Lampung, Bakauheni, Merak, Cibubur).

## Tech Stack
- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide React
- **Grafik:** Recharts (responsive bar/area chart, donut chart, dan horizontal family comparison chart)
- **Database & ORM:** PostgreSQL + Prisma ORM (siap untuk Vercel Postgres, Neon, atau Supabase)
- **Sesi:** Pilih profil keluarga ringan tanpa password menggunakan HTTP-only cookie (`zz_roadtrip_family`)

## 5 Profil Keluarga Bawaan
1. **Ridho Family**
2. **Andi Family**
3. **Arief Family**
4. **Hendra Family**
5. **Fakhri Family**

## Fitur Utama
- **Pencatatan Pengeluaran per Keluarga:** Tambah, edit, dan hapus pengeluaran (nominal Rupiah, kategori `BBM`, `Tol`, `Feri`, `Makan`, `Penginapan`, `Jajan`, `Lainnya`, catatan, tanggal/jam, dan checkpoint rute opsional).
- **Quick-Add Mobile:** Tombol catat cepat di bottom bar mobile dengan chip nominal cepat (`+25 rb` sampai `+500 rb`).
- **Pencarian & Filter:** Filter berdasarkan kata kunci, kategori, rentang tanggal, dan strip checkpoint rute interaktif.
- **Dashboard & Grafik Interaktif:**
  - KPI Total Pengeluaran, Rata-rata per Hari, Kategori Terbesar, dan Jumlah Transaksi.
  - Grafik tren waktu dengan filter `1 Hari`, `3 Hari`, `7 Hari`, dan `1 Bulan` (bisa beralih antara tampilan batang dan area).
  - Grafik donut proporsi kategori.
  - Toggle tampilan **Keluarga Saya** vs **Semua Keluarga** (perbandingan 5 keluarga secara read-only).

## Endpoint API
- `GET /api/users` : Mengambil daftar 5 keluarga.
- `POST /api/auth/login` : Masuk ke profil keluarga dan menyimpan HTTP-only cookie.
- `POST /api/auth/logout` : Keluar dari sesi aktif.
- `GET /api/auth/me` : Memeriksa sesi keluarga aktif.
- `GET /api/expenses` : Mengambil riwayat pengeluaran (mendukung query `userId`, `scope=all`, `category`, `checkpoint`, `search`, `dateFrom`, `dateTo`).
- `POST /api/expenses` : Menambah pengeluaran baru untuk keluarga yang sedang login.
- `GET / PATCH / DELETE /api/expenses/[id]` : Membaca, mengubah, atau menghapus pengeluaran milik keluarga aktif.
- `GET /api/analytics` : Mengambil agregasi KPI dan data grafik (query `userId` opsional dan `range`: `1d` | `3d` | `7d` | `1m`).

## Menjalankan di Lokal
1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env` lalu isi `DATABASE_URL` dan `DIRECT_URL` PostgreSQL kamu:
   ```bash
   cp .env.example .env
   ```
   *(Jika ingin mencoba tampilan lokal cepat tanpa menyiapkan PostgreSQL terlebih dahulu, kamu bisa menjalankan `npm run dev` tanpa `DATABASE_URL` untuk masuk ke Mode Preview Lokal).*
3. Dorong skema Prisma dan jalankan seed untuk membuat 5 keluarga + contoh data pengeluaran:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Langkah Deploy ke Vercel + PostgreSQL
1. Push repository ini ke GitHub, GitLab, atau Bitbucket.
2. Buat project baru di [Vercel](https://vercel.com) dan impor repository tersebut.
3. Siapkan database PostgreSQL:
   - Melalui tab **Storage** di Vercel (Neon / Supabase / Vercel Postgres), atau buat database gratis di [Neon](https://neon.tech) / [Supabase](https://supabase.com).
4. Tambahkan Environment Variables di **Settings > Environment Variables** pada project Vercel:
   - `DATABASE_URL` : Connection string pooled PostgreSQL (tambahkan `?sslmode=require` jika diperlukan provider).
   - `DIRECT_URL` : Direct connection string PostgreSQL untuk migrasi Prisma.
5. Deploy project. Build command bawaan (`npm run build`) sudah menjalankan `prisma generate && next build`.
6. Setelah database terhubung, jalankan migrasi dan seed satu kali dari komputer lokal dengan `DATABASE_URL` & `DIRECT_URL` production:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
7. Aplikasi siap digunakan seluruh keluarga dari HP masing-masing.
