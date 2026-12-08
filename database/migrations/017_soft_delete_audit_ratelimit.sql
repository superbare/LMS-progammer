-- ============================================================================
-- Migrasi 017: Soft Delete akun (admin, pengajar, siswa), Admin Audit Trail,
--              dan Brute-Force Login Rate Limiter.
-- Bersifat aditif dan idempoten.
-- ============================================================================

ALTER TABLE `admin`
    ADD COLUMN IF NOT EXISTS `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `email`,
    ADD COLUMN IF NOT EXISTS `deleted_at` DATETIME NULL DEFAULT NULL AFTER `is_active`;

ALTER TABLE `pengajar`
    ADD COLUMN IF NOT EXISTS `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `email`,
    ADD COLUMN IF NOT EXISTS `deleted_at` DATETIME NULL DEFAULT NULL AFTER `is_active`;

ALTER TABLE `siswa`
    ADD COLUMN IF NOT EXISTS `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `email`,
    ADD COLUMN IF NOT EXISTS `deleted_at` DATETIME NULL DEFAULT NULL AFTER `is_active`;

CREATE TABLE IF NOT EXISTS `admin_audit_logs` (
    `id_log` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_admin` INT(10) UNSIGNED NOT NULL,
    `aksi` VARCHAR(60) NOT NULL,
    `target_role` VARCHAR(20) NOT NULL,
    `target_id` INT(10) UNSIGNED NOT NULL,
    `detail` VARCHAR(255) NULL DEFAULT NULL,
    `ip_address` VARCHAR(45) NULL DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP(),
    PRIMARY KEY (`id_log`),
    KEY `idx_audit_admin` (`id_admin`),
    KEY `idx_audit_created` (`created_at`),
    CONSTRAINT `fk_audit_admin`
        FOREIGN KEY (`id_admin`) REFERENCES `admin` (`id_admin`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `login_attempts` (
    `id_attempt` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
    `identifier` VARCHAR(100) NOT NULL,
    `ip_address` VARCHAR(45) NOT NULL,
    `failed_count` INT(10) UNSIGNED NOT NULL DEFAULT 0,
    `locked_until` DATETIME NULL DEFAULT NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP() ON UPDATE CURRENT_TIMESTAMP(),
    PRIMARY KEY (`id_attempt`),
    UNIQUE KEY `uq_login_attempt_ident_ip` (`identifier`, `ip_address`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
