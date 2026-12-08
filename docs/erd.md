# Entity Relationship Diagram (ERD) — Bank Sampah Digital

Dokumen ini mendefinisikan rancangan basis data relasional untuk aplikasi **Bank Sampah Digital** dengan tingkat normalisasi minimal **3NF (Third Normal Form)**.

---

## 1. Diagram ERD (Mermaid)

```mermaid
erDiagram
    roles {
        INT id PK
        VARCHAR name UK "admin | petugas | nasabah"
        VARCHAR description
        DATETIME created_at
        DATETIME updated_at
    }

    bank_sampah {
        INT id PK
        VARCHAR name
        TEXT address
        VARCHAR phone
        DECIMAL latitude
        DECIMAL longitude
        BOOLEAN is_active
        DATETIME created_at
        DATETIME updated_at
    }

    users {
        BIGINT id PK
        INT role_id FK
        INT bank_sampah_id FK "Nullable untuk admin pusat"
        VARCHAR name
        VARCHAR email UK
        VARCHAR password_hash
        VARCHAR phone
        TEXT address
        BOOLEAN is_active
        DATETIME created_at
        DATETIME updated_at
    }

    waste_categories {
        INT id PK
        VARCHAR name UK "Plastik, Kertas, Logam, Kaca, dll"
        TEXT description
        DATETIME created_at
        DATETIME updated_at
    }

    waste_types {
        INT id PK
        INT category_id FK
        VARCHAR name
        VARCHAR unit "Default: kg"
        DECIMAL price_per_kg
        INT points_per_kg
        BOOLEAN is_active
        DATETIME created_at
        DATETIME updated_at
    }

    deposits {
        BIGINT id PK
        BIGINT nasabah_id FK
        BIGINT petugas_id FK
        INT bank_sampah_id FK
        VARCHAR deposit_code UK
        DECIMAL total_weight_kg
        DECIMAL total_amount
        INT total_points
        TEXT notes
        DATETIME deposited_at
        DATETIME created_at
        DATETIME updated_at
    }

    deposit_details {
        BIGINT id PK
        BIGINT deposit_id FK
        INT waste_type_id FK
        DECIMAL weight_kg
        DECIMAL price_per_kg_snapshot
        INT points_per_kg_snapshot
        DECIMAL subtotal_amount
        INT subtotal_points
        DATETIME created_at
        DATETIME updated_at
    }

    wallets {
        BIGINT id PK
        BIGINT user_id FK, UK
        DECIMAL balance
        INT points_balance
        DATETIME updated_at
    }

    wallet_transactions {
        BIGINT id PK
        BIGINT wallet_id FK
        VARCHAR transaction_type "deposit_credit | withdrawal_debit | redemption_debit | adjustment"
        VARCHAR reference_type "deposit | withdrawal | redemption | manual"
        BIGINT reference_id
        DECIMAL amount_delta
        INT points_delta
        DECIMAL balance_after
        INT points_after
        VARCHAR description
        DATETIME created_at
    }

    withdrawals {
        BIGINT id PK
        BIGINT user_id FK
        INT bank_sampah_id FK
        BIGINT processed_by FK "Nullable, petugas/admin"
        DECIMAL amount
        VARCHAR status "pending | approved | completed | rejected"
        DATETIME requested_at
        DATETIME processed_at
        DATETIME created_at
        DATETIME updated_at
    }

    rewards {
        INT id PK
        VARCHAR name
        TEXT description
        INT points_required
        INT stock
        BOOLEAN is_active
        DATETIME created_at
        DATETIME updated_at
    }

    redemptions {
        BIGINT id PK
        BIGINT user_id FK
        INT reward_id FK
        INT bank_sampah_id FK
        BIGINT processed_by FK "Nullable, petugas/admin"
        INT quantity
        INT points_spent
        VARCHAR status "pending | approved | completed | cancelled"
        DATETIME redeemed_at
        DATETIME created_at
        DATETIME updated_at
    }

    roles ||--o{ users : "memiliki"
    bank_sampah ||--o{ users : "menaungi"

    waste_categories ||--o{ waste_types : "mengelompokkan"

    users ||--o{ deposits : "menyetor (nasabah_id)"
    users ||--o{ deposits : "mencatat (petugas_id)"
    bank_sampah ||--o{ deposits : "lokasi setoran"

    deposits ||--|{ deposit_details : "memiliki item"
    waste_types ||--o{ deposit_details : "jenis sampah"

    users ||--o| wallets : "memiliki dompet"
    wallets ||--o{ wallet_transactions : "mencatat mutasi"

    users ||--o{ withdrawals : "mengajukan (user_id)"
    users ||--o{ withdrawals : "memproses (processed_by)"
    bank_sampah ||--o{ withdrawals : "lokasi pencairan"

    users ||--o{ redemptions : "menukar poin (user_id)"
    users ||--o{ redemptions : "memproses (processed_by)"
    rewards ||--o{ redemptions : "hadiah ditukar"
    bank_sampah ||--o{ redemptions : "lokasi pengambilan"
```

---

## 2. Kepatuhan Normalisasi (Minimal 3NF)

1. **1NF (First Normal Form):**
   - Seluruh atribut bernilai atomik (tidak ada array atau multi-valued column).
   - Setiap tabel memiliki Primary Key (`id`) yang unik, dan tidak ada repeating group (item sampah per setoran dipisah ke tabel `deposit_details`).
2. **2NF (Second Normal Form):**
   - Seluruh tabel menggunakan single-column surrogate Primary Key (`id`), sehingga tidak ada ketergantungan parsial (partial dependency) terhadap sebagian kunci komposit.
3. **3NF (Third Normal Form):**
   - Tidak ada ketergantungan transitif (transitive dependency) antar kolom non-key:
     - Nama & deskripsi role dipisah ke `roles`, tidak disimpan berulang di `users`.
     - Alamat dan kontak lokasi dipisah ke `bank_sampah`, tidak disimpan di `users`, `deposits`, `withdrawals`, maupun `redemptions`.
     - Nama kategori sampah dipisah ke `waste_categories`, terpisah dari `waste_types`.
     - `price_per_kg_snapshot` dan `points_per_kg_snapshot` pada `deposit_details` bukan ketergantungan transitif dari `waste_types`, melainkan nilai historis saat transaksi terjadi sehingga perubahan tarif master tidak merusak histori transaksi.

---

## 3. Penjelasan Singkat Tiap Relasi (1:1, 1:N, M:N)

| Relasi | Kardinalitas | Alasan Desain |
| :--- | :---: | :--- |
| `roles` → `users` | **1:N** | Satu role (`admin`, `petugas`, `nasabah`) dapat dimiliki oleh banyak pengguna, sedangkan setiap pengguna memiliki satu role utama. |
| `bank_sampah` → `users` | **1:N** | Satu lokasi bank sampah menaungi banyak nasabah dan petugas; seorang user terdaftar pada maksimal satu unit bank sampah (opsional bagi admin pusat). |
| `waste_categories` → `waste_types` | **1:N** | Satu kategori sampah (mis. Plastik) membawahi banyak jenis sampah spesifik (mis. Botol PET, Gelas Plastik), dan setiap jenis sampah masuk ke satu kategori. |
| `users` → `deposits` *(nasabah_id)* | **1:N** | Satu nasabah dapat melakukan banyak transaksi setoran dari waktu ke waktu; satu transaksi setoran dimiliki oleh tepat satu nasabah. |
| `users` → `deposits` *(petugas_id)* | **1:N** | Satu petugas dapat mencatat banyak transaksi setoran; setiap setoran dicatat oleh satu petugas yang bertugas. |
| `bank_sampah` → `deposits` | **1:N** | Satu lokasi bank sampah menerima banyak setoran; setiap transaksi setoran terjadi di satu lokasi bank sampah. |
| `deposits` ↔ `waste_types` *(via `deposit_details`)* | **M:N (dipecah menjadi 1:N & 1:N)** | Dalam satu kali setoran, nasabah dapat menyetor berbagai jenis sampah sekaligus, dan satu jenis sampah dapat muncul di banyak transaksi setoran. Relasi M:N ini dipecah melalui tabel penghubung `deposit_details` untuk menyimpan berat (`weight_kg`) dan snapshot harga/poin per item. |
| `users` → `wallets` | **1:1 (1:0..1)** | Setiap nasabah memiliki tepat satu dompet saldo & poin (`user_id` bersifat `UNIQUE`), sementara akun admin/petugas tidak wajib memiliki dompet. |
| `wallets` → `wallet_transactions` | **1:N** | Satu dompet memiliki banyak riwayat mutasi (kredit setoran, debit penarikan saldo, debit penukaran poin) sebagai buku besar (*audit trail*). |
| `users` → `withdrawals` *(user_id & processed_by)* | **1:N** | Satu nasabah dapat mengajukan banyak penarikan saldo, dan satu petugas/admin dapat memproses banyak pengajuan penarikan. |
| `bank_sampah` → `withdrawals` | **1:N** | Satu lokasi bank sampah melayani banyak transaksi pencairan saldo. |
| `users` ↔ `rewards` *(via `redemptions`)* | **M:N (dipecah menjadi 1:N & 1:N)** | Satu nasabah dapat menukar poin dengan berbagai jenis hadiah/sembako, dan satu jenis hadiah dapat ditukar oleh banyak nasabah. Relasi M:N ini dipecah melalui tabel transaksi `redemptions` untuk mencatat jumlah (`quantity`), poin terpakai, status, dan petugas pemroses. |
| `bank_sampah` → `redemptions` | **1:N** | Satu lokasi bank sampah menjadi tempat pengambilan banyak transaksi penukaran hadiah/sembako. |
