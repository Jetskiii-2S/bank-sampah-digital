-- ============================================================================
-- Schema Database: Bank Sampah Digital
-- Engine: InnoDB | Charset: utf8mb4 | Target: MySQL 8.0+
-- Konsisten dengan docs/erd.md dan docs/data-dictionary.md
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `bank_sampah_digital`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `bank_sampah_digital`;

-- ----------------------------------------------------------------------------
-- 1. Tabel: roles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Tabel: bank_sampah
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `bank_sampah` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `address` TEXT NOT NULL,
  `phone` VARCHAR(20) NULL DEFAULT NULL,
  `latitude` DECIMAL(10,8) NULL DEFAULT NULL,
  `longitude` DECIMAL(11,8) NULL DEFAULT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bank_sampah_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Tabel: users
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `role_id` INT NOT NULL,
  `bank_sampah_id` INT NULL DEFAULT NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20) NULL DEFAULT NULL,
  `address` TEXT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role_id` (`role_id`),
  KEY `idx_users_bank_sampah_id` (`bank_sampah_id`),
  KEY `idx_users_is_active` (`is_active`),
  CONSTRAINT `fk_users_role_id`
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_users_bank_sampah_id`
    FOREIGN KEY (`bank_sampah_id`) REFERENCES `bank_sampah` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Tabel: waste_categories
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `waste_categories` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_waste_categories_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Tabel: waste_types
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `waste_types` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `category_id` INT NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `unit` VARCHAR(20) NOT NULL DEFAULT 'kg',
  `price_per_kg` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `points_per_kg` INT NOT NULL DEFAULT 0,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_waste_types_category_id` (`category_id`),
  KEY `idx_waste_types_is_active` (`is_active`),
  CONSTRAINT `fk_waste_types_category_id`
    FOREIGN KEY (`category_id`) REFERENCES `waste_categories` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Tabel: deposits
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `deposits` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `nasabah_id` BIGINT NOT NULL,
  `petugas_id` BIGINT NOT NULL,
  `bank_sampah_id` INT NOT NULL,
  `deposit_code` VARCHAR(50) NOT NULL,
  `total_weight_kg` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `total_points` INT NOT NULL DEFAULT 0,
  `notes` TEXT NULL,
  `deposited_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_deposits_deposit_code` (`deposit_code`),
  KEY `idx_deposits_nasabah_id` (`nasabah_id`),
  KEY `idx_deposits_petugas_id` (`petugas_id`),
  KEY `idx_deposits_bank_sampah_id` (`bank_sampah_id`),
  KEY `idx_deposits_deposited_at` (`deposited_at`),
  CONSTRAINT `fk_deposits_nasabah_id`
    FOREIGN KEY (`nasabah_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_deposits_petugas_id`
    FOREIGN KEY (`petugas_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_deposits_bank_sampah_id`
    FOREIGN KEY (`bank_sampah_id`) REFERENCES `bank_sampah` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Tabel: deposit_details
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `deposit_details` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `deposit_id` BIGINT NOT NULL,
  `waste_type_id` INT NOT NULL,
  `weight_kg` DECIMAL(10,2) NOT NULL,
  `price_per_kg_snapshot` DECIMAL(12,2) NOT NULL,
  `points_per_kg_snapshot` INT NOT NULL,
  `subtotal_amount` DECIMAL(14,2) NOT NULL,
  `subtotal_points` INT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_deposit_details_deposit_id` (`deposit_id`),
  KEY `idx_deposit_details_waste_type_id` (`waste_type_id`),
  CONSTRAINT `fk_deposit_details_deposit_id`
    FOREIGN KEY (`deposit_id`) REFERENCES `deposits` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_deposit_details_waste_type_id`
    FOREIGN KEY (`waste_type_id`) REFERENCES `waste_types` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Tabel: wallets
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `wallets` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `balance` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `points_balance` INT NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wallets_user_id` (`user_id`),
  CONSTRAINT `fk_wallets_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Tabel: wallet_transactions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `wallet_transactions` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `wallet_id` BIGINT NOT NULL,
  `transaction_type` VARCHAR(30) NOT NULL,
  `reference_type` VARCHAR(30) NOT NULL,
  `reference_id` BIGINT NULL DEFAULT NULL,
  `amount_delta` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `points_delta` INT NOT NULL DEFAULT 0,
  `balance_after` DECIMAL(14,2) NOT NULL,
  `points_after` INT NOT NULL,
  `description` VARCHAR(255) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wallet_transactions_wallet_id` (`wallet_id`),
  KEY `idx_wallet_transactions_reference` (`reference_type`, `reference_id`),
  KEY `idx_wallet_transactions_created_at` (`created_at`),
  CONSTRAINT `fk_wallet_transactions_wallet_id`
    FOREIGN KEY (`wallet_id`) REFERENCES `wallets` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. Tabel: withdrawals
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `withdrawals` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `bank_sampah_id` INT NOT NULL,
  `processed_by` BIGINT NULL DEFAULT NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending',
  `requested_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_withdrawals_user_id` (`user_id`),
  KEY `idx_withdrawals_bank_sampah_id` (`bank_sampah_id`),
  KEY `idx_withdrawals_processed_by` (`processed_by`),
  KEY `idx_withdrawals_status` (`status`),
  CONSTRAINT `fk_withdrawals_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_withdrawals_bank_sampah_id`
    FOREIGN KEY (`bank_sampah_id`) REFERENCES `bank_sampah` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_withdrawals_processed_by`
    FOREIGN KEY (`processed_by`) REFERENCES `users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. Tabel: rewards
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `rewards` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT NULL,
  `points_required` INT NOT NULL,
  `stock` INT NOT NULL DEFAULT 0,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rewards_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. Tabel: redemptions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `redemptions` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `reward_id` INT NOT NULL,
  `bank_sampah_id` INT NOT NULL,
  `processed_by` BIGINT NULL DEFAULT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `points_spent` INT NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending',
  `redeemed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_redemptions_user_id` (`user_id`),
  KEY `idx_redemptions_reward_id` (`reward_id`),
  KEY `idx_redemptions_bank_sampah_id` (`bank_sampah_id`),
  KEY `idx_redemptions_processed_by` (`processed_by`),
  KEY `idx_redemptions_status` (`status`),
  CONSTRAINT `fk_redemptions_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_redemptions_reward_id`
    FOREIGN KEY (`reward_id`) REFERENCES `rewards` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_redemptions_bank_sampah_id`
    FOREIGN KEY (`bank_sampah_id`) REFERENCES `bank_sampah` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_redemptions_processed_by`
    FOREIGN KEY (`processed_by`) REFERENCES `users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
