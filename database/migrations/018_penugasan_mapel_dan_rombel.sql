-- ================================================================================
-- MIGRASI 018 : Pemisahan Kelas (Rombel) & Mata Pelajaran untuk Penugasan Guru,
--               Timestamp Penugasan Guru Baru, dan Sinkronisasi Data Master.
-- ================================================================================

ALTER TABLE `kelas`
    ADD COLUMN IF NOT EXISTS `tingkat_kelas` VARCHAR(60) NULL DEFAULT NULL AFTER `nama_kelas`,
    ADD COLUMN IF NOT EXISTS `mata_pelajaran` VARCHAR(100) NULL DEFAULT NULL AFTER `tingkat_kelas`;

ALTER TABLE `kelas_pengajar`
    ADD COLUMN IF NOT EXISTS `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Backfill otomatis tingkat_kelas & mata_pelajaran dari format "Mata Pelajaran - Kelas ..."
UPDATE `kelas`
   SET `mata_pelajaran` = TRIM(SUBSTRING_INDEX(`nama_kelas`, ' - ', 1)),
       `tingkat_kelas`  = TRIM(SUBSTRING_INDEX(`nama_kelas`, ' - ', -1))
 WHERE `nama_kelas` LIKE '% - %'
   AND (`mata_pelajaran` IS NULL OR `tingkat_kelas` IS NULL);

UPDATE `kelas`
   SET `mata_pelajaran` = COALESCE(`mata_pelajaran`, `nama_kelas`),
       `tingkat_kelas`  = COALESCE(`tingkat_kelas`, `nama_kelas`)
 WHERE `mata_pelajaran` IS NULL OR `tingkat_kelas` IS NULL;
