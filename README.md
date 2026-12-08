# Bank Sampah Digital

Aplikasi **Bank Sampah Digital** berbasis **Node.js + Express + MySQL 8 (Sequelize ORM)** lengkap dengan **Web UI** di folder `public/` untuk membantu masyarakat mengelola setoran sampah, memantau saldo & poin, menarik saldo, serta menukar poin dengan hadiah/sembako.

---

## Fitur Utama

1. **Autentikasi & Otorisasi Berbasis Role (`admin`, `petugas`, `nasabah`)** menggunakan JWT dan `bcrypt`.
2. **Pencatatan Setoran Sampah** oleh petugas/admin (multi-item jenis sampah & berat kg) dengan perhitungan otomatis dan penyimpanan *snapshot* harga/poin.
3. **Pembaruan Saldo & Poin Otomatis** di dalam *database transaction* (`SELECT ... FOR UPDATE`) beserta pencatatan buku besar mutasi (`wallet_transactions`).
4. **Penarikan Saldo & Penukaran Poin Hadiah/Sembako** oleh nasabah, lengkap dengan validasi kecukupan saldo/poin, stok hadiah, dan proses persetujuan oleh petugas/admin.
5. **Manajemen Master Data & Laporan** (jenis sampah, tarif/kg, lokasi bank sampah, katalog hadiah, pengguna, ringkasan transaksi, rekap jenis sampah, dan leaderboard nasabah).
6. **Web UI Terintegrasi** di `http://localhost:3000` untuk seluruh role (`admin`, `petugas`, `nasabah`).

---

## Tech Stack

- **Backend:** Node.js, Express
- **Database:** MySQL 8 (`mysql2` + Sequelize ORM)
- **Autentikasi:** `jsonwebtoken` (JWT) + `bcrypt`
- **Validasi:** `express-validator`
- **Konfigurasi:** `dotenv`
- **Frontend UI:** HTML, CSS, Vanilla JS (`public/`)
- **Arsitektur:** MVC (`config`, `models`, `controllers`, `routes`, `middlewares`)

---

## Prasyarat

- **Node.js** v18+ (disarankan LTS) & **npm**
- **MySQL 8.0+** (bisa menggunakan Docker, MySQL Installer, XAMPP, atau Laragon)

---

## Panduan Instalasi & Menjalankan Proyek

### 1. Clone Repository & Install Dependensi

```bash
git clone https://github.com/username/bank-sampah-digital.git
cd bank-sampah-digital
npm install
```

### 2. Jalankan MySQL 8

Pilih salah satu cara berikut:

**Opsi A — Menggunakan Docker (Direkomendasikan):**
```bash
docker run --name mysql-banksampah -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8.0
```

**Opsi B — Menggunakan MySQL Lokal (MySQL Installer / XAMPP / Laragon):**
Pastikan service MySQL berjalan di port `3306`.

### 3. Impor Skema Database & Data Awal

Jalankan `database/schema.sql` terlebih dahulu, kemudian `database/seed.sql`.

**Jika memakai MySQL CLI lokal:**
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

**Jika memakai Docker (PowerShell / Windows):**
```powershell
Get-Content database/schema.sql | docker exec -i mysql-banksampah mysql -uroot -proot
Get-Content database/seed.sql | docker exec -i mysql-banksampah mysql -uroot -proot
```

### 4. Konfigurasi `.env`

Salin `.env.example` menjadi `.env`:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux / Git Bash
cp .env.example .env
```

Lalu buka `.env` dan sesuaikan nilainya (pastikan file disimpan):

| Variabel | Contoh Nilai | Keterangan |
| :--- | :--- | :--- |
| `PORT` | `3000` | Port HTTP server Express |
| `NODE_ENV` | `development` | Mode environment (`development` / `production`) |
| `DB_HOST` | `127.0.0.1` | Host server MySQL |
| `DB_PORT` | `3306` | Port server MySQL |
| `DB_NAME` | `bank_sampah_digital` | Nama database |
| `DB_USER` | `root` | Username MySQL |
| `DB_PASSWORD` | `root` | Password MySQL (sesuaikan dengan password MySQL Anda) |
| `JWT_SECRET` | `ganti_dengan_secret_key_panjang` | Secret key untuk menandatangani token JWT |
| `JWT_EXPIRES_IN` | `1d` | Masa berlaku token JWT |

### 5. Jalankan Aplikasi

```bash
# Mode development (auto-reload dengan nodemon)
npm run dev

# Atau mode production
npm start
```

Jika berhasil, terminal akan menampilkan:
```text
Koneksi database MySQL berhasil.
Server Bank Sampah Digital berjalan di http://localhost:3000
```

---

## Mengakses Aplikasi (Web UI & API)

- **Web UI:** Buka browser ke **[http://localhost:3000](http://localhost:3000)**
- **Health Check API:** **[http://localhost:3000/api/health](http://localhost:3000/api/health)**

### Akun Demo Bawaan (`database/seed.sql`)

Semua akun seed menggunakan password: **`password`**

| Role | Email | Hak Akses di Web UI |
| :--- | :--- | :--- |
| `admin` | `admin@banksampah.id` | Laporan, kelola jenis & harga sampah, hadiah, lokasi, pengguna, setoran, penarikan, penukaran |
| `petugas` | `petugas@banksampah.id` | Catat setoran sampah, proses penarikan saldo, proses penukaran poin, lihat laporan |
| `nasabah` | `budi@warga.id` | Lihat dompet & mutasi, riwayat setoran, ajukan tarik saldo, tukar poin hadiah |
| `nasabah` | `siti@warga.id` | Sama seperti nasabah |

---

## Daftar Endpoint REST API

Base URL: `/api`
Untuk endpoint terproteksi, sertakan header: `Authorization: Bearer <token>`

### 1. Health Check
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Publik | Cek status server API |

### 2. Autentikasi (`/api/auth`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publik | Registrasi nasabah baru (otomatis membuat wallet) |
| `POST` | `/api/auth/login` | Publik | Login dan mendapatkan JWT token |
| `GET` | `/api/auth/me` | Semua role | Profil & wallet user yang sedang login |

### 3. Pengguna (`/api/users`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | `admin`, `petugas` | Daftar pengguna (filter `role`, `bank_sampah_id`, `is_active`) |
| `GET` | `/api/users/:id` | `admin`, `petugas`, atau diri sendiri | Detail pengguna |
| `POST` | `/api/users` | `admin` | Tambah akun baru (`admin`, `petugas`, `nasabah`) |
| `PATCH` | `/api/users/:id` | `admin` | Perbarui data, role, lokasi, atau status aktif user |

### 4. Lokasi Bank Sampah (`/api/bank-sampah`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bank-sampah` | Publik | Daftar lokasi unit bank sampah |
| `POST` | `/api/bank-sampah` | `admin` | Tambah lokasi bank sampah |
| `PUT` | `/api/bank-sampah/:id` | `admin` | Perbarui lokasi bank sampah |
| `DELETE` | `/api/bank-sampah/:id` | `admin` | Nonaktifkan lokasi bank sampah |

### 5. Kategori & Jenis Sampah (`/api/waste-types`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/waste-types/categories` | Publik | Daftar kategori sampah |
| `POST` | `/api/waste-types/categories` | `admin` | Tambah kategori sampah |
| `GET` | `/api/waste-types` | Publik | Daftar jenis sampah & harga per kg |
| `GET` | `/api/waste-types/:id` | Publik | Detail jenis sampah |
| `POST` | `/api/waste-types` | `admin` | Tambah jenis sampah & tarif |
| `PUT` | `/api/waste-types/:id` | `admin` | Perbarui jenis sampah & tarif |
| `DELETE` | `/api/waste-types/:id` | `admin` | Nonaktifkan jenis sampah |

### 6. Setoran Sampah (`/api/deposits`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/deposits` | `admin`, `petugas`, `nasabah` | Daftar setoran (nasabah hanya miliknya sendiri) |
| `GET` | `/api/deposits/:id` | `admin`, `petugas`, `nasabah` | Detail setoran beserta item sampah |
| `POST` | `/api/deposits` | `petugas`, `admin` | Catat setoran baru & tambah saldo/poin dalam DB transaction |

### 7. Dompet & Penarikan Saldo (`/api/wallets`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/wallets/me` | `nasabah` | Lihat saldo, poin, dan riwayat mutasi sendiri |
| `GET` | `/api/wallets/:userId` | `admin`, `petugas` | Lihat saldo & mutasi milik nasabah tertentu |
| `GET` | `/api/wallets/withdrawals` | `admin`, `petugas`, `nasabah` | Daftar pengajuan penarikan saldo |
| `POST` | `/api/wallets/withdrawals` | `nasabah` | Ajukan penarikan saldo |
| `PATCH` | `/api/wallets/withdrawals/:id/process` | `petugas`, `admin` | Proses penarikan (`approved`, `completed`, `rejected`) |

### 8. Hadiah / Sembako (`/api/rewards`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/rewards` | Publik | Katalog hadiah & sembako |
| `GET` | `/api/rewards/:id` | Publik | Detail hadiah |
| `POST` | `/api/rewards` | `admin` | Tambah hadiah/sembako |
| `PUT` | `/api/rewards/:id` | `admin` | Perbarui hadiah/stok/poin |
| `DELETE` | `/api/rewards/:id` | `admin` | Nonaktifkan hadiah |

### 9. Penukaran Poin (`/api/redemptions`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/redemptions` | `admin`, `petugas`, `nasabah` | Daftar penukaran poin |
| `POST` | `/api/redemptions` | `nasabah` | Tukar poin dengan hadiah/sembako dalam DB transaction |
| `PATCH` | `/api/redemptions/:id/process` | `petugas`, `admin` | Proses penukaran (`approved`, `completed`, `cancelled`) |

### 10. Laporan (`/api/reports`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports/summary` | `admin`, `petugas` | Ringkasan total setoran, berat, nilai Rp, penarikan, dan penukaran |
| `GET` | `/api/reports/waste-breakdown` | `admin`, `petugas` | Rekapitulasi berat dan nilai per jenis sampah |
| `GET` | `/api/reports/nasabah-leaderboard` | `admin`, `petugas` | Peringkat nasabah berdasarkan total berat setoran |

---

## Struktur Proyek

```text
├── config/          # Konfigurasi environment & koneksi Sequelize MySQL
├── controllers/     # Logika bisnis tiap modul (auth, deposits, wallets, dll.)
├── database/        # schema.sql (DDL 12 tabel) & seed.sql (data awal)
├── docs/            # ERD (erd.md, erd.png) & Data Dictionary (data-dictionary.md)
├── middlewares/     # Autentikasi JWT, otorisasi role, validasi, & error handler
├── models/          # 12 model Sequelize + relasi antar tabel
├── public/          # Web UI statis (index.html, styles.css, app.js)
├── routes/          # Definisi endpoint REST API & aturan express-validator
├── app.js           # Konfigurasi Express app
├── server.js        # Entrypoint server
├── .env.example     # Template konfigurasi environment
└── package.json
```

---

## Troubleshooting

- **`connect ECONNREFUSED 127.0.0.1:3306`:** Pastikan container Docker / service MySQL sudah berjalan di port `3306`.
- **`Access denied for user 'root'@'...' (using password: NO)`:** Pastikan file `.env` sudah diisi `DB_PASSWORD=...` sesuai password MySQL dan sudah disimpan (*save*).
- **`Unknown database 'bank_sampah_digital'`:** Jalankan `database/schema.sql` dan `database/seed.sql` terlebih dahulu sebelum menjalankan `npm start`.

---

## Dokumentasi Database

- **ERD:** [docs/erd.md](./docs/erd.md) ([erd.png](./docs/erd.png))
- **Data Dictionary:** [docs/data-dictionary.md](./docs/data-dictionary.md)
- **SQL DDL & Seed:** [database/schema.sql](./database/schema.sql) & [database/seed.sql](./database/seed.sql)
