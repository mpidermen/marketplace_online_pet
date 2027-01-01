# Petopia — Marketplace Hewan Peliharaan & Perlengkapan Terverifikasi

Petopia adalah aplikasi web marketplace hewan peliharaan dan perlengkapan yang dibangun sebagai Tugas Besar Project-Based Learning (PJBL) mata kuliah **Pemrograman Web**, Program Studi **Informatika — Universitas Muhammadiyah Malang (UMM)** oleh kelompok **tim alah**.

Platform ini menghubungkan pembeli dengan penjual hewan peliharaan dan perlengkapan terverifikasi, sekaligus menyediakan fitur autentikasi berbasis peran, katalog asynchronous, manajemen listing, serta moderasi admin.

---

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Tim Pengembang](#tim-pengembang)
- [Arsitektur dan Tech Stack](#arsitektur-dan-tech-stack)
- [Dokumentasi Tahap 1 sampai 6](#dokumentasi-tahap-1-sampai-6)
- [Struktur Folder](#struktur-folder)
- [Konfigurasi Environment Variable](#konfigurasi-environment-variable)
- [Cara Menjalankan di Lokal](#cara-menjalankan-di-lokal)
- [Pengujian, Deployment, dan Rollback](#pengujian-deployment-dan-rollback)
- [Catatan Tambahan](#catatan-tambahan)

---

## Tentang Proyek

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | Petopia (Pet Marketplace) |
| **Mata Kuliah** | Pemrograman Web — Informatika UMM |
| **Kelompok** | tim alah |
| **Repositori GitHub** | https://github.com/mpidermen/marketplace_online_pet (`main` & `feat/backend-php-oop`) |
| **Live URL Utama (Vercel)** | https://marketplace-online-pet.vercel.app *(terhubung ke repo utama, 16 deployments)* |
| **Live URL Alternatif** | https://petopia-app-inky.vercel.app *(deployment proyek anggota `petopia-app`)* |
| **Backend Cloud** | Supabase Production (PostgreSQL, Auth, Storage bucket `petopia-images`, region `ap-northeast-2`) |
| **REST API OOP** | PHP 8.2 OOP (Composer PSR-4, PDO MySQL `petopia_db`) |
| **Video Demo (YouTube Publik)** | *Tambahkan tautan video YouTube publik di sini setelah diunggah* |

---

## Tim Pengembang

| Nama Lengkap | NIM | GitHub | Peran & Kontribusi Utama |
| :--- | :--- | :--- | :--- |
| **Mohammad Bagas Fais Saputra** | `202410370110196` | `@mpidermen` | **Ketua** — Database & Integration Developer (Supabase, repo utama GitHub, sinkronisasi branch `main`) |
| **Shonia Ardhy Prastiwi** | `202410370110209` | — | **Anggota** — Backend Developer (REST API PHP OOP, endpoint `pets.php`, kontrak respons JSON, dan pengembangan UI katalog) |
| **Gita Fadila Mayangsari** | `202410370110215` | — | **Anggota** — Testing, Documentation & Deployment (skenario uji end-to-end, validasi/error handling, dokumentasi & video demo) |
| **Muhamad Michael Zaim Al Izzy** | `202410370110447` | `@michaelkaseppp` | **Anggota** — Frontend Developer (React + Vite + Tailwind CSS, Fetch API `petApi.js`, deployment Vercel, dan dokumentasi teknis) |

---

## Arsitektur dan Tech Stack

Petopia menggunakan pendekatan **dual-backend** agar layanan cloud (autentikasi, database utama, dan penyimpanan file) terpisah rapi dari modul REST API PHP OOP relasional.

| Lapisan | Teknologi | Peran |
| :--- | :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS | Antarmuka SPA responsif (*mobile-first*), routing, manajemen state & konsumsi API |
| **Cloud Backend** | Supabase (PostgreSQL, Auth, Storage) | Registrasi/login/logout, sesi JWT, data utama marketplace, dan bucket gambar `petopia-images` |
| **REST API OOP** | PHP 8.2, Composer PSR-4, PDO MySQL | Endpoint katalog hewan terverifikasi (`GET /api/pets.php`) berbasis arsitektur berlapis |
| **Hosting & CI/CD** | Vercel + GitHub | Build otomatis Vite dan deployment HTTPS setiap ada *push* ke branch `main` |

```text
Pengguna (Browser / Mobile)
        │  HTTPS
        ▼
Frontend React + Vite + Tailwind (Vercel)
  ├── Supabase Client (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
  │     └──▶ Supabase Cloud Production
  │           • Auth (Register, Login, Logout, Session)
  │           • PostgreSQL (profiles, pets, products, categories, orders, order_items, reviews, app_settings)
  │           • Storage (bucket petopia-images)
  │
  └── petApi.js — Fetch API (VITE_API_URL, timeout 8s)
        └──▶ Backend PHP 8.2 OOP (PSR-4, CORS)
              • PetController -> PetCatalogService -> PdoPetRepository -> Entity Pet
              • MySQL (petopia_db, tabel pets) — lingkungan demo lokal localhost:8000/api
```

> **Catatan Deployment:** Pada lingkungan online Vercel, layanan **Supabase Production** aktif langsung secara daring. Endpoint **PHP OOP + MySQL** dijalankan secara lokal (`http://localhost:8000/api`) selama belum di-deploy ke hosting PHP/MySQL eksternal.

---

## Dokumentasi Tahap 1 sampai 6

### Tahap 1 — Analisis Kebutuhan Web

- **Masalah Utama:**
  1. Informasi jual-beli hewan peliharaan tersebar di banyak platform dan tidak terpusat.
  2. Pembeli kesulitan memastikan penjual yang benar-benar terpercaya.
  3. Penjual kecil belum memiliki sarana digital terstruktur untuk memajang produk dan mengelola pesanan.
- **Aktor dan Kebutuhan Fungsional:**
  - **Pengunjung:** melihat halaman beranda serta katalog hewan dan produk.
  - **Pembeli:** login dan logout, mengelola profil akun, dan membuat pesanan.
  - **Penjual:** menambah produk/listing hewan, melihat, dan memproses pesanan masuk.
  - **Admin:** meninjau, menyetujui, atau menolak pendaftaran penjual; memantau, memoderasi, dan menonaktifkan akun atau produk yang melanggar.
- **Kebutuhan Non-Fungsional:**
  - **Keamanan:** autentikasi berbasis peran (*role*), password tersimpan dalam bentuk hash, validasi input di server, pembatasan tipe/ukuran unggahan file, dan komunikasi HTTPS saat dipublikasikan.
  - **Kinerja:** target waktu muat halaman utama/katalog di bawah 3 detik pada koneksi normal, pencarian/filter responsif, dan ukuran gambar dibatasi.
  - **Responsivitas & Ketersediaan:** menyesuaikan layar ponsel, tablet, dan desktop pada peramban modern (Chrome, Firefox, Edge), serta mudah diakses online.

### Tahap 2 — Perancangan UI dan Interaktivitas

- **Struktur Halaman:** kerangka konsisten berupa *navbar* (logo, pencarian, Hewan, Produk, Keranjang, Masuk/Daftar), area konten utama, dan *footer*, dibagi sesuai peran pengguna.
- **HTML Semantik & Aksesibilitas:** memakai `header`, `nav`, `main`, `section`, `article`, `aside`, dan `footer`, atribut `alt` pada gambar, serta `label` yang terhubung ke input formulir.
- **Strategi Responsif (*Mobile-First* dengan Tailwind CSS):**
  - **Ponsel:** grid 1–2 kolom dengan menu *hamburger*.
  - **Tablet:** grid 2–3 kolom.
  - **Desktop:** grid 3–4 kolom dengan panel filter di samping.
- **Interaktivitas DOM & Alur Event:** mengikuti alur `event -> handler mengubah state -> UI diperbarui`. Event utama: `click` (keranjang & menu hamburger), `input` (pencarian), `change` (filter kategori), dan `submit` (validasi formulir).

### Tahap 3 — Konsumsi API dan Arsitektur OOP

- **Backend PHP 8.2 OOP (PSR-4):** namespace utama `Petopia\` dipetakan ke `backend/src/` melalui `composer.json` dan dimuat otomatis lewat `vendor/autoload.php`.
  - `Config/Database.php` — koneksi PDO MySQL terenkapsulasi (`petopia_db`).
  - `Contracts/PetRepositoryInterface.php` — kontrak abstraksi akses data katalog hewan.
  - `Models/Pet.php` — *entity* OOP terenkapsulasi dengan metode `toArray()`.
  - `Repositories/PdoPetRepository.php` — implementasi kueri SQL memakai **PDO Prepared Statements** untuk mencegah SQL Injection.
  - `Services/PetCatalogService.php` — validasi *whitelist* kategori (`Kucing`, `Anjing`, `Burung`, `Ikan`, `Hamster`, `Kelinci`) dengan `InvalidArgumentException` (HTTP `400`).
  - `Controllers/PetController.php` — pengelola request HTTP, pembentuk respons JSON, dan penanganan error `Throwable` (HTTP `500`) tanpa membocorkan kredensial database.
- **Constructor Dependency Injection:** `PdoPetRepository` disuntikkan ke `PetCatalogService`, lalu `PetCatalogService` disuntikkan ke `PetController`.
- **Frontend Fetch API (`src/services/petApi.js` & `src/components/LivePetCatalog.jsx`):**
  - Memakai `async/await` dan `URLSearchParams` untuk parameter query (`category`, `search`).
  - **Loading:** state `loading` diset `true` saat request dimulai dan kembali `false` di blok `finally`.
  - **Error:** memeriksa `response.ok` dan `payload.status === "success"`, menampilkan pesan peringatan + tombol *Coba Lagi*.
  - **Timeout:** menggunakan `AbortController` dengan batas waktu **8 detik**.
  - **Empty State:** menampilkan pesan informatif dan tombol reset filter ketika array `data` kosong.
- **Format Respons JSON (`GET /api/pets.php`):**

```json
{
  "status": "success",
  "total": 8,
  "data": [
    {
      "id": 1,
      "name": "Mochi - Kucing Persia Peaknose",
      "category": "Kucing",
      "breed": "Persia",
      "price": 2500000,
      "age_months": 4,
      "seller_verified": true,
      "image_url": "[https://marketplace-online-pet.vercel.app/assets/persia.jpg](https://marketplace-online-pet.vercel.app/assets/persia.jpg)"
    }
  ]
}
```

### Tahap 4 — Database, MVC, REST API, dan CRUD

- **8 Entitas Utama (Supabase PostgreSQL):** `profiles`, `pets`, `products`, `categories`, `orders`, `order_items`, `reviews`, dan `app_settings`.
- **Aturan Integritas Basis Data:** menerapkan `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL`, `UNIQUE`, `CHECK` (misalnya harga dan stok tidak boleh negatif), serta `DEFAULT`.
- **Skema & Operasi CRUD:**
  - **Create:** menambah data hewan, produk, kategori, dan transaksi pesanan.
  - **Read:** menampilkan katalog, detail item, dan riwayat pesanan.
  - **Update:** memperbarui profil, data produk/hewan, dan status pesanan.
  - **Delete:** menghapus data produk/hewan sesuai hak akses pengguna.
- **Standar HTTP Method & Status Code REST API:**
  - Method: `GET` (baca), `POST` (tambah), `PUT`/`PATCH` (ubah), `DELETE` (hapus).
  - Status code: `200` OK, `201` Created, `400` Bad Request, `401` Unauthorized, `403` Forbidden, `404` Not Found, `500` Internal Server Error.
  - Contoh endpoint PHP OOP katalog hewan: `GET /api/pets.php`, `GET /api/pets.php?category=Kucing`, `GET /api/pets.php?search=Persia`.

### Tahap 5 — Autentikasi, Otorisasi, dan File Storage

- **Alur Autentikasi:** registrasi dengan pemilihan peran (**Pembeli** atau **Penjual**), login memakai email dan password melalui Supabase Auth, serta logout via tombol **Keluar**.
- **Otorisasi & Proteksi Rute:** komponen `src/routes/ProtectedRoute.jsx` membatasi akses halaman sesuai status login dan peran pengguna agar akses langsung melalui URL tidak dapat melewati pembatasan menu semata.
- **Validasi Upload & Storage Aman:**
  - Gambar produk/hewan disimpan di **Supabase Storage** pada bucket **`petopia-images`**.
  - Validasi dilakukan untuk membatasi tipe berkas gambar dan ukuran file agar file tidak valid (seperti `.pdf` atau file terlalu besar) ditolak.

### Tahap 6 — Integrasi Full-Stack dan Deployment

- **CORS:** header `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, dan `Access-Control-Allow-Headers` diatur eksplisit pada `backend/public/api/pets.php`.
- **Environment Variable:** berkas `.env` lokal diabaikan oleh `.gitignore`; repositori hanya menyertakan `.env.example`. Di produksi, variabel dipasang melalui **Vercel Project Settings -> Environment Variables**.
- **SPA Routing:** berkas `vercel.json` menangani *rewrite* rute React sehingga refresh di halaman seperti `/katalog-hewan` atau `/register` tidak menghasilkan HTTP `404`.
- **Pemantauan Infrastruktur:** database Supabase Production terpantau **Healthy** (`ap-northeast-2 · Nano`), dan deployment frontend Vercel berstatus **Ready** (`Error Rate 0%`).

---

## Struktur Folder

```text
marketplace_online_pet/
├── backend/
│   ├── composer.json                     # Konfigurasi autoload PSR-4 ("Petopia\\": "src/")
│   ├── public/
│   │   └── api/
│   │       └── pets.php                  # Entry point REST API & header CORS
│   └── src/
│       ├── Config/
│       │   └── Database.php              # Koneksi PDO MySQL (petopia_db)
│       ├── Contracts/
│       │   └── PetRepositoryInterface.php
│       ├── Controllers/
│       │   └── PetController.php
│       ├── Models/
│       │   └── Pet.php
│       ├── Repositories/
│       │   └── PdoPetRepository.php
│       └── Services/
│           └── PetCatalogService.php
├── public/                               # Aset publik (termasuk video slider halaman register)
├── src/
│   ├── components/
│   │   └── LivePetCatalog.jsx            # Tampilan katalog hewan terhubung ke API PHP OOP
│   ├── pages/
│   │   ├── buyer/                        # Beranda, Katalog, Login, Register, Profil, Riwayat Pesanan
│   │   └── seller/                       # Halaman & form kelola listing penjual
│   ├── routes/
│   │   └── ProtectedRoute.jsx            # Proteksi rute berbasis login & role
│   ├── services/
│   │   └── petApi.js                     # Modul Fetch API + AbortController timeout 8 detik
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example                          # Template environment variable tanpa kredensial aktif
├── .gitignore                            # Mengabaikan .env, node_modules/, dan backend/vendor/
├── index.html
├── package.json
├── vercel.json                           # Konfigurasi SPA rewrite di Vercel
└── vite.config.js
```

---

## Konfigurasi Environment Variable

Salin `.env.example` menjadi `.env` di folder utama proyek (**jangan pernah mengunggah file `.env` ke GitHub**):

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<supabase-publishable-or-anon-key>
VITE_API_URL=http://localhost:8000/api
```

> Saat backend PHP OOP sudah di-deploy ke hosting online HTTPS, ganti nilai `VITE_API_URL` dengan URL HTTPS server backend tersebut lalu lakukan *redeploy* di Vercel.

---

## Cara Menjalankan di Lokal

### 1. Clone Repositori

```bash
git clone [https://github.com/mpidermen/marketplace_online_pet.git](https://github.com/mpidermen/marketplace_online_pet.git)
cd marketplace_online_pet
```

### 2. Frontend (React + Vite)

```bash
npm install
npm run dev
```

Untuk *build* versi produksi:

```bash
npm run build
```

Jika Node.js di Windows mengalami batas memori (*Out of Memory*) saat menjalankan `dev` atau `build`, tambahkan opsi berikut di PowerShell:

```powershell
$env:NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### 3. Backend PHP OOP + MySQL (Opsional Demo Lokal)

1. Nyalakan **MySQL** melalui **Laragon** dan pastikan database `petopia_db` beserta tabel `pets` (8 dataset hewan) sudah tersedia.
2. Buka terminal di dalam folder `backend/`:

```bash
cd backend
composer install
php -S localhost:8000 -t public
```

3. Akses katalog terintegrasi pada URL lokal Vite (umumnya `http://localhost:5173/katalog-hewan`).

---

## Pengujian, Deployment, dan Rollback

### Cakupan Pengujian End-to-End

| Kategori | Cakupan Uji |
| :--- | :--- |
| **Fungsional** | Navigasi beranda, pencarian & filter katalog, register/login/logout, perbedaan menu Pembeli vs Penjual, dan upload foto listing |
| **Keamanan** | Proteksi akses URL langsung (`ProtectedRoute`), validasi tipe/ukuran upload (menolak `.pdf`), PDO Prepared Statements anti SQL Injection, validasi HTTP `400`/`500`, dan `.env` terlindungi `.gitignore` |
| **Performa** | Build produksi Vite (`npm run build`), desain responsif *mobile-first*, timeout Fetch API 8 detik (`AbortController`), serta pemantauan resource database Supabase |

### Alur Deployment Otomatis (GitHub -> Vercel)

1. Perubahan dikembangkan di branch fitur lalu digabung (*merge*) ke branch **`main`**.
2. Setiap *push* ke `main` otomatis memicu build Vite (`dist/`) dan deployment HTTPS ke Vercel (`vercel.json` mengatur *routing* SPA).
3. Verifikasi halaman utama, rute `/katalog-hewan`, `/register`, `/login`, dan status **Healthy** di Supabase.

### Prosedur Rollback

- **Rollback Cepat (Vercel):** buka *Dashboard Vercel* -> **Deployments** -> pilih deployment stabil sebelumnya -> klik **Instant Rollback** / **Promote to Production**.
- **Rollback Kode (Git):** jalankan perintah berikut agar riwayat commit tetap utuh tanpa *force-push*:

```bash
git revert <commit-hash>
git push origin main
```

---

## Catatan Tambahan

- Proyek ini dikembangkan untuk keperluan akademik mata kuliah **Pemrograman Web**, Program Studi **Informatika — Universitas Muhammadiyah Malang (UMM)**.
- Rencana pengembangan selanjutnya mencakup penyeragaman satu domain Vercel resmi, deployment penuh backend PHP OOP + MySQL ke hosting HTTPS, aktivasi backup otomatis database, pembersihan berkas arsip yang tidak dipakai (`src.zip`), serta penambahan pengujian otomatis berkala.
