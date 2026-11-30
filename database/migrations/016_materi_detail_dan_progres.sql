-- ============================================================================
-- Migrasi 016: Kolom detail materi (deskripsi, pertemuan) & tabel progres
--              pembelajaran siswa (materi_selesai).
-- Bersifat aditif (tidak menghapus/mengubah struktur lama PM).
-- ============================================================================

ALTER TABLE `materi`
    ADD COLUMN IF NOT EXISTS `deskripsi` TEXT NULL AFTER `judul`,
    ADD COLUMN IF NOT EXISTS `pertemuan` TINYINT UNSIGNED NULL AFTER `deskripsi`;

CREATE TABLE IF NOT EXISTS `materi_selesai` (
    `id_materi_selesai` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_materi` INT(10) UNSIGNED NOT NULL,
    `id_siswa` INT(10) UNSIGNED NOT NULL,
    `waktu_selesai` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP(),
    PRIMARY KEY (`id_materi_selesai`),
    UNIQUE KEY `uq_materi_selesai_siswa` (`id_materi`, `id_siswa`),
    KEY `idx_materi_selesai_siswa` (`id_siswa`),
    CONSTRAINT `fk_materi_selesai_materi`
        FOREIGN KEY (`id_materi`) REFERENCES `materi` (`id_materi`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_materi_selesai_siswa`
        FOREIGN KEY (`id_siswa`) REFERENCES `siswa` (`id_siswa`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
