# Data Dictionary — Bank Sampah Digital

Dokumen ini berisi kamus data lengkap untuk seluruh tabel pada basis data **Bank Sampah Digital** (MySQL) yang disusun 100% konsisten dengan [erd.md](./erd.md).

---

## 1. `roles`

Menyimpan daftar peran (role) pengguna dalam sistem (`admin`, `petugas`, `nasabah`) untuk keperluan otorisasi berbasis role (RBAC).

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik role |
| `name` | `VARCHAR` | `50` | `NOT NULL` | `UNIQUE` | - | Nama role (`admin`, `petugas`, `nasabah`) |
| `description` | `VARCHAR` | `255` | `NULL` | - | `NULL` | Deskripsi singkat hak akses role |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:** Tidak ada.

---

## 2. `bank_sampah`

Menyimpan data master lokasi/unit Bank Sampah yang beroperasi dan melayani setoran, pencairan saldo, serta penukaran hadiah.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik unit bank sampah |
| `name` | `VARCHAR` | `150` | `NOT NULL` | - | - | Nama unit/cabang bank sampah |
| `address` | `TEXT` | - | `NOT NULL` | - | - | Alamat lengkap lokasi bank sampah |
| `phone` | `VARCHAR` | `20` | `NULL` | - | `NULL` | Nomor telepon kontak unit |
| `latitude` | `DECIMAL` | `10,8` | `NULL` | - | `NULL` | Koordinat lintang lokasi |
| `longitude` | `DECIMAL` | `11,8` | `NULL` | - | `NULL` | Koordinat bujur lokasi |
| `is_active` | `BOOLEAN` | `1` | `NOT NULL` | - | `TRUE` | Status aktif operasional unit |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:** Tidak ada.

---

## 3. `users`

Menyimpan data akun seluruh pengguna aplikasi (admin, petugas, dan nasabah/warga) beserta kredensial autentikasi.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik pengguna |
| `role_id` | `INT` | - | `NOT NULL` | `FK` | - | Referensi ke `roles.id` |
| `bank_sampah_id` | `INT` | - | `NULL` | `FK` | `NULL` | Referensi ke `bank_sampah.id` (opsional untuk admin pusat) |
| `name` | `VARCHAR` | `120` | `NOT NULL` | - | - | Nama lengkap pengguna |
| `email` | `VARCHAR` | `150` | `NOT NULL` | `UNIQUE` | - | Alamat email untuk login |
| `password_hash` | `VARCHAR` | `255` | `NOT NULL` | - | - | Hash password hasil enkripsi `bcrypt` |
| `phone` | `VARCHAR` | `20` | `NULL` | - | `NULL` | Nomor telepon/WhatsApp pengguna |
| `address` | `TEXT` | - | `NULL` | - | `NULL` | Alamat tempat tinggal pengguna |
| `is_active` | `BOOLEAN` | `1` | `NOT NULL` | - | `TRUE` | Status aktif akun pengguna |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:**
- `users.role_id` -> `roles.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `users.bank_sampah_id` -> `bank_sampah.id` (`ON DELETE SET NULL`, `ON UPDATE CASCADE`)

---

## 4. `waste_categories`

Menyimpan kategori induk sampah (seperti Plastik, Kertas, Logam, Kaca, Organik) untuk pengelompokan jenis sampah.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik kategori sampah |
| `name` | `VARCHAR` | `100` | `NOT NULL` | `UNIQUE` | - | Nama kategori sampah |
| `description` | `TEXT` | - | `NULL` | - | `NULL` | Deskripsi kategori sampah |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:** Tidak ada.

---

## 5. `waste_types`

Menyimpan daftar jenis sampah spesifik beserta tarif harga per kg dan poin per kg yang dikelola oleh admin.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik jenis sampah |
| `category_id` | `INT` | - | `NOT NULL` | `FK` | - | Referensi ke `waste_categories.id` |
| `name` | `VARCHAR` | `120` | `NOT NULL` | - | - | Nama jenis sampah (mis. Botol PET Bening) |
| `unit` | `VARCHAR` | `20` | `NOT NULL` | - | `'kg'` | Satuan timbangan sampah |
| `price_per_kg` | `DECIMAL` | `12,2` | `NOT NULL` | - | `0.00` | Harga beli saat ini per kg (Rupiah) |
| `points_per_kg` | `INT` | - | `NOT NULL` | - | `0` | Jumlah poin yang diperoleh per kg |
| `is_active` | `BOOLEAN` | `1` | `NOT NULL` | - | `TRUE` | Status apakah jenis sampah masih diterima |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:**
- `waste_types.category_id` -> `waste_categories.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)

---

## 6. `deposits`

Menyimpan data header transaksi setoran sampah nasabah yang dicatat oleh petugas di suatu lokasi bank sampah.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik transaksi setoran |
| `nasabah_id` | `BIGINT` | - | `NOT NULL` | `FK` | - | Referensi ke `users.id` (nasabah penyetor) |
| `petugas_id` | `BIGINT` | - | `NOT NULL` | `FK` | - | Referensi ke `users.id` (petugas pencatat) |
| `bank_sampah_id` | `INT` | - | `NOT NULL` | `FK` | - | Referensi ke `bank_sampah.id` (lokasi setoran) |
| `deposit_code` | `VARCHAR` | `50` | `NOT NULL` | `UNIQUE` | - | Kode unik struk/transaksi setoran |
| `total_weight_kg` | `DECIMAL` | `10,2` | `NOT NULL` | - | `0.00` | Akumulasi berat seluruh item setoran (kg) |
| `total_amount` | `DECIMAL` | `14,2` | `NOT NULL` | - | `0.00` | Total nilai saldo Rupiah yang didapat |
| `total_points` | `INT` | - | `NOT NULL` | - | `0` | Total poin yang diperoleh dari setoran |
| `notes` | `TEXT` | - | `NULL` | - | `NULL` | Catatan tambahan transaksi |
| `deposited_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu transaksi setoran dilakukan |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:**
- `deposits.nasabah_id` -> `users.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `deposits.petugas_id` -> `users.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `deposits.bank_sampah_id` -> `bank_sampah.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)

---

## 7. `deposit_details`

Menyimpan rincian item jenis sampah pada setiap transaksi setoran (memecah relasi M:N antara `deposits` dan `waste_types`) beserta *snapshot* tarif saat transaksi terjadi.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik detail setoran |
| `deposit_id` | `BIGINT` | - | `NOT NULL` | `FK` | - | Referensi ke `deposits.id` |
| `waste_type_id` | `INT` | - | `NOT NULL` | `FK` | - | Referensi ke `waste_types.id` |
| `weight_kg` | `DECIMAL` | `10,2` | `NOT NULL` | - | - | Berat item sampah yang disetor (kg) |
| `price_per_kg_snapshot` | `DECIMAL` | `12,2` | `NOT NULL` | - | - | Harga per kg saat transaksi dicatat |
| `points_per_kg_snapshot` | `INT` | - | `NOT NULL` | - | - | Poin per kg saat transaksi dicatat |
| `subtotal_amount` | `DECIMAL` | `14,2` | `NOT NULL` | - | - | Hasil hitung `weight_kg * price_per_kg_snapshot` |
| `subtotal_points` | `INT` | - | `NOT NULL` | - | - | Hasil hitung poin untuk item ini |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:**
- `deposit_details.deposit_id` -> `deposits.id` (`ON DELETE CASCADE`, `ON UPDATE CASCADE`)
- `deposit_details.waste_type_id` -> `waste_types.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)

---

## 8. `wallets`

Menyimpan saldo uang (Rupiah) dan saldo poin aktif milik masing-masing nasabah dalam relasi 1:1 terhadap `users`.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik dompet |
| `user_id` | `BIGINT` | - | `NOT NULL` | `FK, UNIQUE` | - | Referensi unik ke `users.id` (pemilik dompet) |
| `balance` | `DECIMAL` | `14,2` | `NOT NULL` | - | `0.00` | Saldo uang aktif nasabah (Rupiah) |
| `points_balance` | `INT` | - | `NOT NULL` | - | `0` | Saldo poin aktif nasabah |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir saldo/poin |

**Relasi FK:**
- `wallets.user_id` -> `users.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)

---

## 9. `wallet_transactions`

Menyimpan buku besar (*ledger* / *audit trail*) setiap perubahan saldo uang maupun poin pada dompet nasabah, baik dari setoran, penarikan saldo, penukaran poin, maupun penyesuaian manual.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik mutasi dompet |
| `wallet_id` | `BIGINT` | - | `NOT NULL` | `FK` | - | Referensi ke `wallets.id` |
| `transaction_type` | `VARCHAR` | `30` | `NOT NULL` | - | - | Jenis mutasi (`deposit_credit`, `withdrawal_debit`, `redemption_debit`, `adjustment`) |
| `reference_type` | `VARCHAR` | `30` | `NOT NULL` | - | - | Sumber referensi (`deposit`, `withdrawal`, `redemption`, `manual`) |
| `reference_id` | `BIGINT` | - | `NULL` | - | `NULL` | ID record pada tabel sumber (`deposits`, `withdrawals`, atau `redemptions`) |
| `amount_delta` | `DECIMAL` | `14,2` | `NOT NULL` | - | `0.00` | Perubahan nominal saldo (+ untuk kredit, - untuk debit) |
| `points_delta` | `INT` | - | `NOT NULL` | - | `0` | Perubahan jumlah poin (+ untuk kredit, - untuk debit) |
| `balance_after` | `DECIMAL` | `14,2` | `NOT NULL` | - | - | Saldo uang setelah mutasi terjadi |
| `points_after` | `INT` | - | `NOT NULL` | - | - | Saldo poin setelah mutasi terjadi |
| `description` | `VARCHAR` | `255` | `NULL` | - | `NULL` | Keterangan mutasi |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu terjadinya mutasi |

**Relasi FK:**
- `wallet_transactions.wallet_id` -> `wallets.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)

---

## 10. `withdrawals`

Menyimpan pengajuan dan status pemrosesan penarikan saldo uang oleh nasabah di unit bank sampah.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik transaksi penarikan |
| `user_id` | `BIGINT` | - | `NOT NULL` | `FK` | - | Referensi ke `users.id` (nasabah pemohon) |
| `bank_sampah_id` | `INT` | - | `NOT NULL` | `FK` | - | Referensi ke `bank_sampah.id` (lokasi pencairan) |
| `processed_by` | `BIGINT` | - | `NULL` | `FK` | `NULL` | Referensi ke `users.id` (petugas/admin pemroses) |
| `amount` | `DECIMAL` | `14,2` | `NOT NULL` | - | - | Nominal saldo yang ditarik (Rupiah) |
| `status` | `VARCHAR` | `20` | `NOT NULL` | - | `'pending'` | Status pengajuan (`pending`, `approved`, `completed`, `rejected`) |
| `requested_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu nasabah mengajukan penarikan |
| `processed_at` | `DATETIME` | - | `NULL` | - | `NULL` | Waktu penarikan diproses petugas/admin |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:**
- `withdrawals.user_id` -> `users.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `withdrawals.bank_sampah_id` -> `bank_sampah.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `withdrawals.processed_by` -> `users.id` (`ON DELETE SET NULL`, `ON UPDATE CASCADE`)

---

## 11. `rewards`

Menyimpan katalog hadiah atau paket sembako yang dapat ditukar oleh nasabah menggunakan poin.

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik hadiah/sembako |
| `name` | `VARCHAR` | `150` | `NOT NULL` | - | - | Nama hadiah atau paket sembako |
| `description` | `TEXT` | - | `NULL` | - | `NULL` | Deskripsi detail hadiah |
| `points_required` | `INT` | - | `NOT NULL` | - | - | Jumlah poin yang dibutuhkan per unit hadiah |
| `stock` | `INT` | - | `NOT NULL` | - | `0` | Jumlah stok hadiah tersedia |
| `is_active` | `BOOLEAN` | `1` | `NOT NULL` | - | `TRUE` | Status ketersediaan item di katalog |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:** Tidak ada.

---

## 12. `redemptions`

Menyimpan transaksi penukaran poin nasabah dengan item hadiah/sembako (memecah relasi M:N antara `users` dan `rewards`).

| Nama Kolom | Tipe Data | Panjang | Null/Not Null | Key (PK/FK/UNIQUE) | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | - | `NOT NULL` | `PK` | `AUTO_INCREMENT` | Identifier unik transaksi penukaran |
| `user_id` | `BIGINT` | - | `NOT NULL` | `FK` | - | Referensi ke `users.id` (nasabah penukar poin) |
| `reward_id` | `INT` | - | `NOT NULL` | `FK` | - | Referensi ke `rewards.id` (hadiah yang dipilih) |
| `bank_sampah_id` | `INT` | - | `NOT NULL` | `FK` | - | Referensi ke `bank_sampah.id` (lokasi pengambilan) |
| `processed_by` | `BIGINT` | - | `NULL` | `FK` | `NULL` | Referensi ke `users.id` (petugas/admin pemroses) |
| `quantity` | `INT` | - | `NOT NULL` | - | `1` | Jumlah unit hadiah yang ditukar |
| `points_spent` | `INT` | - | `NOT NULL` | - | - | Total poin yang digunakan (`quantity * points_required`) |
| `status` | `VARCHAR` | `20` | `NOT NULL` | - | `'pending'` | Status penukaran (`pending`, `approved`, `completed`, `cancelled`) |
| `redeemed_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pengajuan penukaran poin |
| `created_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembuatan record |
| `updated_at` | `DATETIME` | - | `NOT NULL` | - | `CURRENT_TIMESTAMP` | Waktu pembaruan terakhir record |

**Relasi FK:**
- `redemptions.user_id` -> `users.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `redemptions.reward_id` -> `rewards.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `redemptions.bank_sampah_id` -> `bank_sampah.id` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`)
- `redemptions.processed_by` -> `users.id` (`ON DELETE SET NULL`, `ON UPDATE CASCADE`)
