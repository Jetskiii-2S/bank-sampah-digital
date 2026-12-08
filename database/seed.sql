-- ============================================================================
-- Seed Data Awal: Bank Sampah Digital
-- Target: MySQL 8.0+ (jalankan setelah database/schema.sql)
-- Catatan: Password default semua akun seed adalah "password"
--          (bcrypt hash: $2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi)
-- ============================================================================

USE `bank_sampah_digital`;

START TRANSACTION;

-- ----------------------------------------------------------------------------
-- 1. Seed: roles
-- ----------------------------------------------------------------------------
INSERT INTO `roles` (`id`, `name`, `description`) VALUES
  (1, 'admin', 'Administrator sistem: mengelola master jenis sampah, harga, lokasi, hadiah, dan laporan'),
  (2, 'petugas', 'Petugas unit bank sampah: mencatat setoran dan memproses penarikan/penukaran'),
  (3, 'nasabah', 'Warga/nasabah: menyetor sampah, memantau saldo/poin, menarik saldo, dan menukar hadiah');

-- ----------------------------------------------------------------------------
-- 2. Seed: bank_sampah (lokasi unit)
-- ----------------------------------------------------------------------------
INSERT INTO `bank_sampah` (`id`, `name`, `address`, `phone`, `latitude`, `longitude`, `is_active`) VALUES
  (1, 'Bank Sampah Induk Melati', 'Jl. Melati Raya No. 12, Jakarta Selatan', '021-7890123', -6.26149300, 106.81060000, TRUE),
  (2, 'Bank Sampah Unit Cendana', 'Jl. Cendana Barat No. 5, Jakarta Selatan', '021-7890456', -6.27310000, 106.82450000, TRUE);

-- ----------------------------------------------------------------------------
-- 3. Seed: users (1 admin, 1 petugas, 2 contoh nasabah)
-- ----------------------------------------------------------------------------
INSERT INTO `users` (`id`, `role_id`, `bank_sampah_id`, `name`, `email`, `password_hash`, `phone`, `address`, `is_active`) VALUES
  (1, 1, NULL, 'Admin Utama', 'admin@banksampah.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081100000001', 'Kantor Pusat Bank Sampah Digital', TRUE),
  (2, 2, 1, 'Andi Petugas', 'petugas@banksampah.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081200000002', 'Jl. Melati Raya No. 12, Jakarta Selatan', TRUE),
  (3, 3, 1, 'Budi Santoso', 'budi@warga.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081300000003', 'Jl. Kenanga No. 8 RT 02/RW 04', TRUE),
  (4, 3, 1, 'Siti Aminah', 'siti@warga.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081300000004', 'Jl. Anggrek No. 15 RT 03/RW 04', TRUE);

-- ----------------------------------------------------------------------------
-- 4. Seed: waste_categories
-- ----------------------------------------------------------------------------
INSERT INTO `waste_categories` (`id`, `name`, `description`) VALUES
  (1, 'Plastik', 'Sampah berbahan dasar plastik daur ulang seperti PET, PP, dan HDPE'),
  (2, 'Kertas', 'Kardus, kertas HVS, koran, dan majalah bekas'),
  (3, 'Logam', 'Kaleng aluminium, besi tua, dan tembaga'),
  (4, 'Kaca', 'Botol kaca bening maupun berwarna yang masih utuh atau pecahan bersih');

-- ----------------------------------------------------------------------------
-- 5. Seed: waste_types
-- ----------------------------------------------------------------------------
INSERT INTO `waste_types` (`id`, `category_id`, `name`, `unit`, `price_per_kg`, `points_per_kg`, `is_active`) VALUES
  (1, 1, 'Botol PET Bening', 'kg', 3500.00, 35, TRUE),
  (2, 1, 'Gelas Plastik PP', 'kg', 2500.00, 25, TRUE),
  (3, 2, 'Kardus Bekas', 'kg', 2000.00, 20, TRUE),
  (4, 2, 'Kertas HVS Bekas', 'kg', 2200.00, 22, TRUE),
  (5, 3, 'Kaleng Aluminium', 'kg', 12000.00, 120, TRUE),
  (6, 4, 'Botol Kaca Utuh', 'kg', 1000.00, 10, TRUE);

-- ----------------------------------------------------------------------------
-- 6. Seed: deposits (contoh transaksi setoran)
-- ----------------------------------------------------------------------------
INSERT INTO `deposits` (`id`, `nasabah_id`, `petugas_id`, `bank_sampah_id`, `deposit_code`, `total_weight_kg`, `total_amount`, `total_points`, `notes`, `deposited_at`) VALUES
  (1, 3, 2, 1, 'DEP-20261201-0001', 7.00, 18500.00, 185, 'Setoran rutin mingguan Budi', '2026-12-01 09:30:00'),
  (2, 4, 2, 1, 'DEP-20261202-0002', 2.00, 24000.00, 240, 'Setoran kaleng aluminium Siti', '2026-12-02 10:15:00');

-- ----------------------------------------------------------------------------
-- 7. Seed: deposit_details
-- ----------------------------------------------------------------------------
INSERT INTO `deposit_details` (`id`, `deposit_id`, `waste_type_id`, `weight_kg`, `price_per_kg_snapshot`, `points_per_kg_snapshot`, `subtotal_amount`, `subtotal_points`) VALUES
  (1, 1, 1, 3.00, 3500.00, 35, 10500.00, 105),
  (2, 1, 3, 4.00, 2000.00, 20, 8000.00, 80),
  (3, 2, 5, 2.00, 12000.00, 120, 24000.00, 240);

-- ----------------------------------------------------------------------------
-- 8. Seed: wallets (saldo & poin sesuai total setoran)
-- ----------------------------------------------------------------------------
INSERT INTO `wallets` (`id`, `user_id`, `balance`, `points_balance`) VALUES
  (1, 3, 18500.00, 185),
  (2, 4, 24000.00, 240);

-- ----------------------------------------------------------------------------
-- 9. Seed: wallet_transactions (ledger mutasi setoran)
-- ----------------------------------------------------------------------------
INSERT INTO `wallet_transactions` (`id`, `wallet_id`, `transaction_type`, `reference_type`, `reference_id`, `amount_delta`, `points_delta`, `balance_after`, `points_after`, `description`, `created_at`) VALUES
  (1, 1, 'deposit_credit', 'deposit', 1, 18500.00, 185, 18500.00, 185, 'Kredit setoran DEP-20261201-0001', '2026-12-01 09:30:00'),
  (2, 2, 'deposit_credit', 'deposit', 2, 24000.00, 240, 24000.00, 240, 'Kredit setoran DEP-20261202-0002', '2026-12-02 10:15:00');

-- ----------------------------------------------------------------------------
-- 10. Seed: rewards (katalog hadiah/sembako)
-- ----------------------------------------------------------------------------
INSERT INTO `rewards` (`id`, `name`, `description`, `points_required`, `stock`, `is_active`) VALUES
  (1, 'Beras Premium 5 kg', 'Paket beras putih pulen kemasan 5 kg', 500, 20, TRUE),
  (2, 'Minyak Goreng 2 Liter', 'Minyak goreng kemasan pouch 2 liter', 250, 30, TRUE),
  (3, 'Gula Pasir 1 kg', 'Gula pasir kristal putih kemasan 1 kg', 150, 40, TRUE);

COMMIT;
