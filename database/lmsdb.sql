-- MariaDB dump 10.19  Distrib 10.4.28-MariaDB, for osx10.10 (x86_64)
--
-- Host: localhost    Database: lmsdb
-- ------------------------------------------------------
-- Server version	10.4.28-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `absensi`
--

DROP TABLE IF EXISTS `absensi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `absensi` (
  `id_absensi` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kelas` int(10) unsigned NOT NULL,
  `id_pengajar` int(10) unsigned NOT NULL,
  `tanggal` date NOT NULL,
  `waktu_buka` datetime NOT NULL DEFAULT current_timestamp(),
  `waktu_tutup` datetime DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'terbuka',
  `mode` enum('siswa','manual') NOT NULL DEFAULT 'siswa',
  PRIMARY KEY (`id_absensi`),
  KEY `fk_absensi_kelas` (`id_kelas`),
  KEY `fk_absensi_pengajar` (`id_pengajar`),
  CONSTRAINT `fk_absensi_kelas` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_absensi_pengajar` FOREIGN KEY (`id_pengajar`) REFERENCES `pengajar` (`id_pengajar`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=75 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `absensi`
--

LOCK TABLES `absensi` WRITE;
/*!40000 ALTER TABLE `absensi` DISABLE KEYS */;
INSERT INTO `absensi` VALUES (1,1,1,'2026-10-16','2026-10-16 20:01:28',NULL,'terbuka','siswa'),(2,1,1,'2026-10-18','2026-10-18 19:30:21','2026-10-18 19:57:58','tertutup','siswa'),(3,1,1,'2026-11-18','2026-11-18 10:42:00','2026-11-18 23:42:00','tertutup','siswa'),(4,3,3,'2026-12-01','2026-12-01 00:09:24','2026-12-01 09:09:24','tertutup','siswa'),(5,3,3,'2026-11-17','2026-11-17 07:30:00','2026-11-17 09:00:00','tertutup','siswa'),(6,3,3,'2026-11-24','2026-11-24 07:30:00','2026-11-24 09:00:00','tertutup','siswa'),(7,4,3,'2026-12-01','2026-12-01 00:09:24','2026-12-01 09:09:24','tertutup','siswa'),(8,4,3,'2026-11-21','2026-11-21 07:30:00','2026-11-21 09:00:00','tertutup','siswa'),(9,4,3,'2026-11-28','2026-11-28 07:30:00','2026-11-28 09:00:00','tertutup','siswa'),(10,5,3,'2026-11-19','2026-11-19 07:30:00','2026-11-19 09:00:00','tertutup','siswa'),(11,5,3,'2026-11-26','2026-11-26 07:30:00','2026-11-26 09:00:00','tertutup','siswa'),(12,6,3,'2026-11-22','2026-11-22 07:30:00','2026-11-22 09:00:00','tertutup','siswa'),(13,6,3,'2026-11-29','2026-11-29 07:30:00','2026-11-29 09:00:00','tertutup','siswa'),(14,7,3,'2026-11-23','2026-11-23 07:30:00','2026-11-23 09:00:00','tertutup','siswa'),(15,7,3,'2026-11-27','2026-11-27 07:30:00','2026-11-27 09:00:00','tertutup','siswa'),(16,8,3,'2026-11-25','2026-11-25 07:30:00','2026-11-25 09:00:00','tertutup','siswa'),(17,9,3,'2026-11-20','2026-11-20 07:30:00','2026-11-20 09:00:00','tertutup','siswa'),(18,10,3,'2026-11-18','2026-11-18 07:30:00','2026-11-18 09:00:00','tertutup','siswa'),(19,11,3,'2026-12-01','2026-12-01 00:09:24','2026-12-01 09:09:24','tertutup','siswa'),(20,11,3,'2026-11-26','2026-11-26 07:30:00','2026-11-26 09:00:00','tertutup','siswa'),(21,12,3,'2026-11-30','2026-11-30 07:30:00','2026-11-30 09:00:00','tertutup','siswa'),(22,13,3,'2026-05-15','2026-05-15 07:30:00','2026-05-15 09:00:00','tertutup','siswa'),(23,14,3,'2026-08-03','2026-08-03 07:30:00','2026-08-03 09:00:00','tertutup','siswa'),(24,15,3,'2025-09-07','2025-09-07 07:30:00','2025-09-07 09:00:00','tertutup','siswa'),(25,16,3,'2024-09-22','2024-09-22 07:30:00','2024-09-22 09:00:00','tertutup','siswa'),(26,17,3,'2024-12-31','2024-12-31 07:30:00','2024-12-31 09:00:00','tertutup','siswa'),(27,3,5,'2026-12-07','2026-12-07 21:41:36','2026-12-08 06:41:36','tertutup','siswa'),(28,3,5,'2026-11-23','2026-11-23 07:30:00','2026-11-23 09:00:00','tertutup','siswa'),(29,3,5,'2026-11-30','2026-11-30 07:30:00','2026-11-30 09:00:00','tertutup','siswa'),(30,4,4,'2026-12-07','2026-12-07 21:41:36','2026-12-08 06:41:36','tertutup','siswa'),(31,4,4,'2026-11-27','2026-11-27 07:30:00','2026-11-27 09:00:00','tertutup','siswa'),(32,4,4,'2026-12-04','2026-12-04 07:30:00','2026-12-04 09:00:00','tertutup','siswa'),(33,5,4,'2026-11-25','2026-11-25 07:30:00','2026-11-25 09:00:00','tertutup','siswa'),(34,5,4,'2026-12-02','2026-12-02 07:30:00','2026-12-02 09:00:00','tertutup','siswa'),(35,6,4,'2026-11-28','2026-11-28 07:30:00','2026-11-28 09:00:00','tertutup','siswa'),(36,6,4,'2026-12-05','2026-12-05 07:30:00','2026-12-05 09:00:00','tertutup','siswa'),(37,7,3,'2026-12-07','2026-12-07 21:41:36','2026-12-08 06:41:36','tertutup','siswa'),(38,7,3,'2026-11-29','2026-11-29 07:30:00','2026-11-29 09:00:00','tertutup','siswa'),(39,7,3,'2026-12-03','2026-12-03 07:30:00','2026-12-03 09:00:00','tertutup','siswa'),(40,18,4,'2026-12-07','2026-12-07 21:41:36','2026-12-08 06:41:36','tertutup','siswa'),(41,18,4,'2026-11-30','2026-11-30 07:30:00','2026-11-30 09:00:00','tertutup','siswa'),(42,8,4,'2026-12-01','2026-12-01 07:30:00','2026-12-01 09:00:00','tertutup','siswa'),(43,9,4,'2026-11-26','2026-11-26 07:30:00','2026-11-26 09:00:00','tertutup','siswa'),(44,10,4,'2026-11-24','2026-11-24 07:30:00','2026-11-24 09:00:00','tertutup','siswa'),(45,11,5,'2026-12-07','2026-12-07 21:41:36','2026-12-08 06:41:36','tertutup','siswa'),(46,11,5,'2026-12-02','2026-12-02 07:30:00','2026-12-02 09:00:00','tertutup','siswa'),(47,12,5,'2026-12-06','2026-12-06 07:30:00','2026-12-06 09:00:00','tertutup','siswa'),(48,13,5,'2026-05-21','2026-05-21 07:30:00','2026-05-21 09:00:00','tertutup','siswa'),(49,14,3,'2026-08-09','2026-08-09 07:30:00','2026-08-09 09:00:00','tertutup','siswa'),(50,15,4,'2025-09-13','2025-09-13 07:30:00','2025-09-13 09:00:00','tertutup','siswa'),(51,16,5,'2024-09-28','2024-09-28 07:30:00','2024-09-28 09:00:00','tertutup','siswa'),(52,17,5,'2025-01-06','2025-01-06 07:30:00','2025-01-06 09:00:00','tertutup','siswa'),(53,17,5,'2028-05-27','2028-05-27 00:00:00','2026-12-07 23:01:43','tertutup','manual'),(54,17,5,'2028-02-04','2028-02-04 00:00:00','2026-12-07 23:02:15','tertutup','manual'),(55,17,5,'2029-03-15','2029-03-15 00:00:00','2026-12-07 23:02:30','tertutup','manual'),(56,7,3,'2026-12-23','2026-12-23 22:13:00','2026-12-23 23:54:00','terbuka','manual'),(57,14,3,'2026-12-07','2026-12-07 23:17:00','2026-12-07 23:59:00','tertutup','siswa'),(58,19,3,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(59,20,3,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(60,21,3,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(61,22,4,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(62,23,4,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(63,24,4,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(64,25,5,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(65,13,5,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(66,3,5,'2026-12-08','2026-12-08 05:21:37','2026-12-08 14:21:37','tertutup','siswa'),(67,25,5,'2028-02-22','2028-02-22 00:00:00','2026-12-08 06:26:28','tertutup','manual'),(68,25,5,'2028-10-31','2028-10-31 00:00:00','2026-12-08 06:26:49','tertutup','manual'),(69,25,5,'2028-02-08','2028-02-08 00:00:00','2026-12-08 12:53:11','tertutup','manual'),(70,25,5,'2029-04-11','2029-04-11 00:00:00','2026-12-08 13:27:42','tertutup','manual'),(71,25,5,'2029-04-25','2029-04-25 00:00:00','2026-12-11 19:12:22','tertutup','manual'),(72,22,4,'2026-12-11','2026-12-11 19:31:00','2026-12-11 21:31:00','terbuka','siswa'),(73,25,5,'2028-09-11','2028-09-11 00:00:00','2026-12-11 19:36:24','tertutup','manual'),(74,25,5,'2028-06-25','2028-06-25 00:00:00','2026-12-11 19:37:49','tertutup','manual');
/*!40000 ALTER TABLE `absensi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `admin` (
  `id_admin` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `kode_admin` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `deleted_at` datetime DEFAULT NULL,
  `foto_profil` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_admin`),
  UNIQUE KEY `kode_admin` (`kode_admin`),
  UNIQUE KEY `unique_email_admin` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (1,'ADM001','Administrator LMS','$2y$12$LKEhpTf5yQY4YJDzw4Yl.EpG/pgAfr9fGe2huuSBbSeJEUddgA/a',NULL,0,'2026-12-08 06:21:37',NULL),(2,'7777','admin','$2y$10$mrXsZkzsblWhRCHRP8lAe.8Lf4rIR/AgjZtdliDi/ZTPR92d01Eqy',NULL,0,'2026-12-08 06:21:37',NULL),(4,'7700','Admin Sekolah','$2y$10$c9FLyR69U0pk/yhMoc2UgugkPQTSg0iWCUDsh8OxL8UabdcL4W4.G','admin.sekolah@lms.sch.id',1,NULL,NULL);
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admin_audit_logs`
--

DROP TABLE IF EXISTS `admin_audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `admin_audit_logs` (
  `id_log` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_admin` int(10) unsigned NOT NULL,
  `aksi` varchar(60) NOT NULL,
  `target_role` varchar(20) NOT NULL,
  `target_id` int(10) unsigned NOT NULL,
  `detail` varchar(255) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_log`),
  KEY `idx_audit_admin` (`id_admin`),
  KEY `idx_audit_created` (`created_at`),
  CONSTRAINT `fk_audit_admin` FOREIGN KEY (`id_admin`) REFERENCES `admin` (`id_admin`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_audit_logs`
--

LOCK TABLES `admin_audit_logs` WRITE;
/*!40000 ALTER TABLE `admin_audit_logs` DISABLE KEYS */;
INSERT INTO `admin_audit_logs` VALUES (1,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=79.','::1','2026-12-07 08:57:12'),(2,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-07 08:57:12'),(3,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=101.','::1','2026-12-07 23:01:41'),(4,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-07 23:01:41'),(5,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=101.','::1','2026-12-07 23:02:12'),(6,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-07 23:02:12'),(7,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=101.','::1','2026-12-07 23:02:27'),(8,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-07 23:02:27'),(9,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=95.','::1','2026-12-08 06:26:27'),(10,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-08 06:26:28'),(11,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=95.','::1','2026-12-08 06:26:46'),(12,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-08 06:26:47'),(13,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=95.','::1','2026-12-08 12:53:07'),(14,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-08 12:53:08'),(15,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=95.','::1','2026-12-08 13:27:28'),(16,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-08 13:27:28'),(17,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=95.','::1','2026-12-11 19:12:16'),(18,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-11 19:12:17'),(19,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=95.','::1','2026-12-11 19:36:18'),(20,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-11 19:36:18'),(21,4,'SOFT_DELETE_USER','siswa',6,'Soft delete siswa 3301 (Budi Santoso); relasi aktif=95.','::1','2026-12-11 19:37:45'),(22,4,'RESTORE_USER','siswa',6,'Memulihkan akun siswa 3301 (Budi Santoso).','::1','2026-12-11 19:37:45');
/*!40000 ALTER TABLE `admin_audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jawaban_kuis`
--

DROP TABLE IF EXISTS `jawaban_kuis`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jawaban_kuis` (
  `id_jawaban` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_percobaan` int(10) unsigned NOT NULL,
  `id_soal` int(10) unsigned NOT NULL,
  `jawaban` text DEFAULT NULL,
  `nilai_diperoleh` decimal(6,2) unsigned DEFAULT NULL,
  `status_penilaian` varchar(20) NOT NULL DEFAULT 'menunggu',
  `id_penilai` int(10) unsigned DEFAULT NULL,
  `waktu_dinilai` datetime DEFAULT NULL,
  PRIMARY KEY (`id_jawaban`),
  UNIQUE KEY `uq_jawaban_per_soal` (`id_percobaan`,`id_soal`),
  KEY `idx_jawaban_penilai` (`id_penilai`),
  KEY `fk_jawaban_soal` (`id_soal`),
  CONSTRAINT `fk_jawaban_penilai` FOREIGN KEY (`id_penilai`) REFERENCES `pengajar` (`id_pengajar`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_jawaban_percobaan` FOREIGN KEY (`id_percobaan`) REFERENCES `percobaan_kuis` (`id_percobaan`) ON UPDATE CASCADE,
  CONSTRAINT `fk_jawaban_soal` FOREIGN KEY (`id_soal`) REFERENCES `soal_kuis` (`id_soal`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=107 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jawaban_kuis`
--

LOCK TABLES `jawaban_kuis` WRITE;
/*!40000 ALTER TABLE `jawaban_kuis` DISABLE KEYS */;
INSERT INTO `jawaban_kuis` VALUES (1,1,9,'B',25.00,'selesai',NULL,NULL),(2,1,10,'A',25.00,'selesai',NULL,NULL),(3,1,11,'C',25.00,'selesai',NULL,NULL),(4,1,12,'D',25.00,'selesai',NULL,NULL),(5,2,9,'B',25.00,'selesai',NULL,NULL),(6,2,10,'A',25.00,'selesai',NULL,NULL),(7,2,11,'C',25.00,'selesai',NULL,NULL),(8,2,12,'A',0.00,'selesai',NULL,NULL),(9,3,13,'A',20.00,'selesai',NULL,NULL),(10,3,14,'B',20.00,'selesai',NULL,NULL),(11,3,15,'C',20.00,'selesai',NULL,NULL),(12,3,16,'B',20.00,'selesai',NULL,NULL),(13,3,17,'A',0.00,'selesai',NULL,NULL),(14,4,13,'A',20.00,'selesai',NULL,NULL),(15,4,14,'B',20.00,'selesai',NULL,NULL),(16,4,15,'C',20.00,'selesai',NULL,NULL),(17,4,16,'B',20.00,'selesai',NULL,NULL),(18,4,17,'A',0.00,'selesai',NULL,NULL),(19,5,18,'B',25.00,'selesai',NULL,NULL),(20,5,19,'D',25.00,'selesai',NULL,NULL),(21,5,20,'A',25.00,'selesai',NULL,NULL),(22,5,21,'A',0.00,'selesai',NULL,NULL),(23,6,18,'B',25.00,'selesai',NULL,NULL),(24,6,19,'D',25.00,'selesai',NULL,NULL),(25,6,20,'A',25.00,'selesai',NULL,NULL),(26,6,21,'C',25.00,'selesai',NULL,NULL),(27,7,22,'A',25.00,'selesai',NULL,NULL),(28,7,23,'B',25.00,'selesai',NULL,NULL),(29,7,24,'C',25.00,'selesai',NULL,NULL),(30,7,25,'B',25.00,'selesai',NULL,NULL),(31,8,22,'A',25.00,'selesai',NULL,NULL),(32,8,23,'B',25.00,'selesai',NULL,NULL),(33,8,24,'C',25.00,'selesai',NULL,NULL),(34,8,25,'A',0.00,'selesai',NULL,NULL),(35,9,30,'A',25.00,'selesai',NULL,NULL),(36,9,31,'C',25.00,'selesai',NULL,NULL),(37,9,32,'B',25.00,'selesai',NULL,NULL),(38,9,33,'A',0.00,'selesai',NULL,NULL),(39,10,30,'A',25.00,'selesai',NULL,NULL),(40,10,31,'C',25.00,'selesai',NULL,NULL),(41,10,32,'B',25.00,'selesai',NULL,NULL),(42,10,33,'A',0.00,'selesai',NULL,NULL),(43,11,34,'B',25.00,'selesai',NULL,NULL),(44,11,35,'A',25.00,'selesai',NULL,NULL),(45,11,36,'B',25.00,'selesai',NULL,NULL),(46,11,37,'C',25.00,'selesai',NULL,NULL),(47,12,34,'B',25.00,'selesai',NULL,NULL),(48,12,35,'A',25.00,'selesai',NULL,NULL),(49,12,36,'B',25.00,'selesai',NULL,NULL),(50,12,37,'C',25.00,'selesai',NULL,NULL),(51,13,38,'B',25.00,'selesai',NULL,NULL),(52,13,39,'B',25.00,'selesai',NULL,NULL),(53,13,40,'A',25.00,'selesai',NULL,NULL),(54,13,41,'A',0.00,'selesai',NULL,NULL),(55,14,38,'B',25.00,'selesai',NULL,NULL),(56,14,39,'B',25.00,'selesai',NULL,NULL),(57,14,40,'A',25.00,'selesai',NULL,NULL),(58,14,41,'A',0.00,'selesai',NULL,NULL),(59,15,42,'B',25.00,'selesai',NULL,NULL),(60,15,43,'B',25.00,'selesai',NULL,NULL),(61,15,44,'A',25.00,'selesai',NULL,NULL),(62,15,45,'B',25.00,'selesai',NULL,NULL),(63,16,42,'B',25.00,'selesai',NULL,NULL),(64,16,43,'B',25.00,'selesai',NULL,NULL),(65,16,44,'A',25.00,'selesai',NULL,NULL),(66,16,45,'B',25.00,'selesai',NULL,NULL),(67,17,46,'B',25.00,'selesai',NULL,NULL),(68,17,47,'C',25.00,'selesai',NULL,NULL),(69,17,48,'B',25.00,'selesai',NULL,NULL),(70,17,49,'C',25.00,'selesai',NULL,NULL),(71,18,46,'B',25.00,'selesai',NULL,NULL),(72,18,47,'C',25.00,'selesai',NULL,NULL),(73,18,48,'B',25.00,'selesai',NULL,NULL),(74,18,49,'A',0.00,'selesai',NULL,NULL),(75,19,50,'A',50.00,'selesai',NULL,NULL),(76,19,51,'A',0.00,'selesai',NULL,NULL),(77,20,50,'A',50.00,'selesai',NULL,NULL),(78,20,51,'A',0.00,'selesai',NULL,NULL),(79,21,52,'A',25.00,'selesai',NULL,NULL),(80,21,53,'B',25.00,'selesai',NULL,NULL),(81,21,54,'B',25.00,'selesai',NULL,NULL),(82,21,55,'A',0.00,'selesai',NULL,NULL),(83,22,52,'A',25.00,'selesai',NULL,NULL),(84,22,53,'B',25.00,'selesai',NULL,NULL),(85,22,54,'B',25.00,'selesai',NULL,NULL),(86,22,55,'B',25.00,'selesai',NULL,NULL),(87,23,56,'A',50.00,'selesai',NULL,NULL),(88,23,57,'B',50.00,'selesai',NULL,NULL),(89,24,56,'A',50.00,'selesai',NULL,NULL),(90,24,57,'A',0.00,'selesai',NULL,NULL),(91,25,58,'B',50.00,'selesai',NULL,NULL),(92,25,59,'A',50.00,'selesai',NULL,NULL),(93,26,58,'B',50.00,'selesai',NULL,NULL),(94,26,59,'A',50.00,'selesai',NULL,NULL),(95,27,60,'A',25.00,'selesai',NULL,NULL),(96,27,61,'B',25.00,'selesai',NULL,NULL),(97,27,62,'A',25.00,'selesai',NULL,NULL),(98,27,63,'A',0.00,'selesai',NULL,NULL),(99,28,60,'A',25.00,'selesai',NULL,NULL),(100,28,61,'B',25.00,'selesai',NULL,NULL),(101,28,62,'A',25.00,'selesai',NULL,NULL),(102,28,63,'A',0.00,'selesai',NULL,NULL),(103,29,64,'A',50.00,'selesai',NULL,NULL),(104,29,65,'B',50.00,'selesai',NULL,NULL),(105,30,64,'A',50.00,'selesai',NULL,NULL),(106,30,65,'B',50.00,'selesai',NULL,NULL);
/*!40000 ALTER TABLE `jawaban_kuis` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kehadiran`
--

DROP TABLE IF EXISTS `kehadiran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kehadiran` (
  `id_kehadiran` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_absensi` int(10) unsigned NOT NULL,
  `id_siswa` int(10) unsigned NOT NULL,
  `waktu_absen` datetime NOT NULL DEFAULT current_timestamp(),
  `status` varchar(20) NOT NULL DEFAULT 'hadir',
  `catatan_siswa` varchar(255) DEFAULT NULL,
  `catatan_pengajar` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_kehadiran`),
  UNIQUE KEY `uq_kehadiran_absensi_siswa` (`id_absensi`,`id_siswa`),
  KEY `fk_kehadiran_siswa` (`id_siswa`),
  CONSTRAINT `fk_kehadiran_absensi` FOREIGN KEY (`id_absensi`) REFERENCES `absensi` (`id_absensi`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_kehadiran_siswa` FOREIGN KEY (`id_siswa`) REFERENCES `siswa` (`id_siswa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=100 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kehadiran`
--

LOCK TABLES `kehadiran` WRITE;
/*!40000 ALTER TABLE `kehadiran` DISABLE KEYS */;
INSERT INTO `kehadiran` VALUES (1,1,1,'2026-10-16 20:06:58','hadir',NULL,NULL),(2,3,1,'2026-11-18 10:43:42','hadir',NULL,NULL),(3,5,5,'2026-11-17 07:45:00','hadir',NULL,NULL),(4,5,6,'2026-11-17 07:50:00','hadir',NULL,NULL),(5,6,5,'2026-11-24 07:45:00','hadir',NULL,NULL),(6,6,6,'2026-11-24 07:50:00','izin','Lomba Olimpiade Matematika',NULL),(7,8,5,'2026-11-21 07:45:00','hadir',NULL,NULL),(8,8,6,'2026-11-21 07:50:00','hadir',NULL,NULL),(9,9,5,'2026-11-28 07:45:00','izin','[Sakit] Demam ringan, istirahat',NULL),(10,9,6,'2026-11-28 07:50:00','hadir',NULL,NULL),(11,10,5,'2026-11-19 07:45:00','hadir',NULL,NULL),(12,10,6,'2026-11-19 07:50:00','hadir',NULL,NULL),(13,11,5,'2026-11-26 07:45:00','hadir',NULL,NULL),(14,11,6,'2026-11-26 07:50:00','hadir',NULL,NULL),(15,12,5,'2026-11-22 07:45:00','hadir',NULL,NULL),(16,12,6,'2026-11-22 07:50:00','hadir',NULL,NULL),(17,13,5,'2026-11-29 07:45:00','hadir',NULL,NULL),(18,13,6,'2026-11-29 07:50:00','alpa',NULL,NULL),(19,14,5,'2026-11-23 07:45:00','hadir',NULL,NULL),(20,14,6,'2026-11-23 07:50:00','hadir',NULL,NULL),(21,15,5,'2026-11-27 07:45:00','hadir',NULL,NULL),(22,15,6,'2026-11-27 07:50:00','hadir',NULL,NULL),(23,16,5,'2026-11-25 07:45:00','hadir',NULL,NULL),(24,16,6,'2026-11-25 07:50:00','hadir',NULL,NULL),(25,17,5,'2026-11-20 07:45:00','hadir',NULL,NULL),(26,17,6,'2026-11-20 07:50:00','hadir',NULL,NULL),(27,18,5,'2026-11-18 07:45:00','hadir',NULL,NULL),(28,18,6,'2026-11-18 07:50:00','hadir',NULL,NULL),(29,20,5,'2026-11-26 07:45:00','hadir',NULL,NULL),(30,20,6,'2026-11-26 07:50:00','hadir',NULL,NULL),(31,21,5,'2026-11-30 07:45:00','hadir',NULL,NULL),(32,21,6,'2026-11-30 07:50:00','hadir',NULL,NULL),(33,22,5,'2026-05-15 07:45:00','hadir',NULL,NULL),(34,22,6,'2026-05-15 07:50:00','hadir',NULL,NULL),(35,23,5,'2026-08-03 07:45:00','hadir',NULL,NULL),(36,23,6,'2026-08-03 07:50:00','hadir',NULL,NULL),(37,24,5,'2025-09-07 07:45:00','hadir',NULL,NULL),(38,24,6,'2025-09-07 07:50:00','hadir',NULL,NULL),(39,25,5,'2024-09-22 07:45:00','hadir',NULL,NULL),(40,25,6,'2024-09-22 07:50:00','hadir',NULL,NULL),(41,26,5,'2024-12-31 07:45:00','hadir',NULL,NULL),(42,26,6,'2024-12-31 07:50:00','hadir',NULL,NULL),(43,28,5,'2026-11-23 07:45:00','hadir',NULL,NULL),(44,28,6,'2026-11-23 07:50:00','hadir',NULL,NULL),(45,29,5,'2026-11-30 07:45:00','hadir',NULL,NULL),(46,29,6,'2026-11-30 07:50:00','izin','Lomba Olimpiade Matematika',NULL),(47,31,5,'2026-11-27 07:45:00','hadir',NULL,NULL),(48,31,6,'2026-11-27 07:50:00','hadir',NULL,NULL),(49,32,5,'2026-12-04 07:45:00','izin','[Sakit] Demam ringan, istirahat',NULL),(50,32,6,'2026-12-04 07:50:00','hadir',NULL,NULL),(51,33,5,'2026-11-25 07:45:00','hadir',NULL,NULL),(52,33,6,'2026-11-25 07:50:00','hadir',NULL,NULL),(53,34,5,'2026-12-02 07:45:00','hadir',NULL,NULL),(54,34,6,'2026-12-02 07:50:00','hadir',NULL,NULL),(55,35,5,'2026-11-28 07:45:00','hadir',NULL,NULL),(56,35,6,'2026-11-28 07:50:00','hadir',NULL,NULL),(57,36,5,'2026-12-05 07:45:00','hadir',NULL,NULL),(58,36,6,'2026-12-05 07:50:00','alpa',NULL,NULL),(59,38,5,'2026-11-29 07:45:00','hadir',NULL,NULL),(60,38,6,'2026-11-29 07:50:00','hadir',NULL,NULL),(61,39,5,'2026-12-03 07:45:00','hadir',NULL,NULL),(62,39,6,'2026-12-03 07:50:00','hadir',NULL,NULL),(63,41,5,'2026-11-30 07:45:00','hadir',NULL,NULL),(64,41,6,'2026-11-30 07:50:00','izin','Mengikuti kegiatan OSIS tingkat kota',NULL),(65,42,5,'2026-12-01 07:45:00','hadir',NULL,NULL),(66,42,6,'2026-12-01 07:50:00','hadir',NULL,NULL),(67,43,5,'2026-11-26 07:45:00','hadir',NULL,NULL),(68,43,6,'2026-11-26 07:50:00','hadir',NULL,NULL),(69,44,5,'2026-11-24 07:45:00','hadir',NULL,NULL),(70,44,6,'2026-11-24 07:50:00','hadir',NULL,NULL),(71,46,5,'2026-12-02 07:45:00','hadir',NULL,NULL),(72,46,6,'2026-12-02 07:50:00','hadir',NULL,NULL),(73,47,5,'2026-12-06 07:45:00','hadir',NULL,NULL),(74,47,6,'2026-12-06 07:50:00','hadir',NULL,NULL),(75,48,5,'2026-05-21 07:45:00','hadir',NULL,NULL),(76,48,6,'2026-05-21 07:50:00','hadir',NULL,NULL),(77,49,5,'2026-08-09 07:45:00','hadir',NULL,NULL),(78,49,6,'2026-08-09 07:50:00','hadir',NULL,NULL),(79,50,5,'2025-09-13 07:45:00','hadir',NULL,NULL),(80,50,6,'2025-09-13 07:50:00','hadir',NULL,NULL),(81,51,5,'2024-09-28 07:45:00','hadir',NULL,NULL),(82,51,6,'2024-09-28 07:50:00','hadir',NULL,NULL),(83,52,5,'2025-01-06 07:45:00','hadir',NULL,NULL),(84,52,6,'2025-01-06 07:50:00','hadir',NULL,NULL),(85,53,5,'2026-12-07 23:01:43','sakit',NULL,'Demam'),(86,54,5,'2026-12-07 23:02:15','sakit',NULL,'Demam'),(87,55,5,'2026-12-07 23:02:30','sakit',NULL,'Demam'),(88,56,5,'2026-12-07 23:13:17','alpa',NULL,NULL),(89,56,6,'2026-12-07 23:13:17','hadir',NULL,NULL),(90,45,5,'2026-12-07 23:28:38','hadir',NULL,NULL),(91,67,5,'2026-12-08 06:26:28','sakit',NULL,'Demam'),(92,68,5,'2026-12-08 06:26:49','sakit',NULL,'Demam'),(93,69,5,'2026-12-08 12:53:11','sakit',NULL,'Demam'),(94,70,5,'2026-12-08 13:27:42','sakit',NULL,'Demam'),(95,71,5,'2026-12-11 19:12:22','sakit',NULL,'Demam'),(96,72,5,'2026-12-11 19:31:50','hadir',NULL,NULL),(97,73,5,'2026-12-11 19:36:24','sakit',NULL,'Demam'),(98,74,5,'2026-12-11 19:37:49','sakit',NULL,'Demam'),(99,72,6,'2026-12-11 19:43:15','izin','malas',NULL);
/*!40000 ALTER TABLE `kehadiran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kelas`
--

DROP TABLE IF EXISTS `kelas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kelas` (
  `id_kelas` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama_kelas` varchar(100) NOT NULL,
  `tingkat_kelas` varchar(60) DEFAULT NULL,
  `mata_pelajaran` varchar(100) DEFAULT NULL,
  `id_tahun_ajaran` int(10) unsigned DEFAULT NULL,
  `semester` enum('ganjil','genap') DEFAULT NULL,
  PRIMARY KEY (`id_kelas`),
  KEY `fk_kelas_tahun_ajaran` (`id_tahun_ajaran`),
  CONSTRAINT `fk_kelas_tahun_ajaran` FOREIGN KEY (`id_tahun_ajaran`) REFERENCES `tahun_ajaran` (`id_tahun_ajaran`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kelas`
--

LOCK TABLES `kelas` WRITE;
/*!40000 ALTER TABLE `kelas` DISABLE KEYS */;
INSERT INTO `kelas` VALUES (1,'kelas 1','kelas 1','kelas 1',9,NULL),(3,'Matematika - Kelas XII IPA 1','Kelas XII IPA 1','Matematika',9,'ganjil'),(4,'Bahasa Indonesia - Kelas XII IPA 1','Kelas XII IPA 1','Bahasa Indonesia',9,'ganjil'),(5,'Pendidikan Kewarganegaraan - Kelas XII IPA 1','Kelas XII IPA 1','Pendidikan Kewarganegaraan',9,'ganjil'),(6,'Bahasa Inggris - Kelas XII IPA 1','Kelas XII IPA 1','Bahasa Inggris',9,'ganjil'),(7,'IPA / Fisika - Kelas XII IPA 1','Kelas XII IPA 1','IPA / Fisika',9,'ganjil'),(8,'Pendidikan Agama Islam - Kelas XII IPA 1','Kelas XII IPA 1','Pendidikan Agama Islam',9,'ganjil'),(9,'Bahasa Jawa - Kelas XII IPA 1','Kelas XII IPA 1','Bahasa Jawa',9,'ganjil'),(10,'Seni Budaya - Kelas XII IPA 1','Kelas XII IPA 1','Seni Budaya',9,'ganjil'),(11,'Informatika / TIK - Kelas XII IPA 1','Kelas XII IPA 1','Informatika / TIK',9,'ganjil'),(12,'Matematika Peminatan UTBK - Kelas XII IPA 1','Kelas XII IPA 1','Matematika Peminatan UTBK',9,'genap'),(13,'Matematika - Kelas XI IPA 1','Kelas XI IPA 1','Matematika',9,'ganjil'),(14,'IPA / Fisika - Kelas XI IPA 1','Kelas XI IPA 1','IPA / Fisika',9,'genap'),(15,'Bahasa Indonesia - Kelas XI IPA 3','Kelas XI IPA 3','Bahasa Indonesia',9,'ganjil'),(16,'Matematika Wajib - Kelas X IPA 1','Kelas X IPA 1','Matematika Wajib',9,'ganjil'),(17,'Informatika - Kelas X IPA 1','Kelas X IPA 1','Informatika',9,'genap'),(18,'IPS - Kelas XII IPA 1','Kelas XII IPA 1','IPS',9,'ganjil'),(19,'IPA - Kelas X IPA 1','Kelas X IPA 1','IPA',9,'ganjil'),(20,'IPA - Kelas XI IPA 1','Kelas XI IPA 1','IPA',9,'ganjil'),(21,'IPA - Kelas XII IPA 1','Kelas XII IPA 1','IPA',9,'ganjil'),(22,'IPS - Kelas X IPS 1','Kelas X IPS 1','IPS',9,'ganjil'),(23,'IPS - Kelas XI IPS 1','Kelas XI IPS 1','IPS',9,'ganjil'),(24,'IPS - Kelas XII IPS 1','Kelas XII IPS 1','IPS',9,'ganjil'),(25,'Matematika - Kelas X IPA 1','Kelas X IPA 1','Matematika',9,'ganjil');
/*!40000 ALTER TABLE `kelas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kelas_pengajar`
--

DROP TABLE IF EXISTS `kelas_pengajar`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kelas_pengajar` (
  `id_kelas_pengajar` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kelas` int(10) unsigned NOT NULL,
  `id_pengajar` int(10) unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_kelas_pengajar`),
  UNIQUE KEY `uq_kelas_pengajar` (`id_kelas`,`id_pengajar`),
  KEY `fk_kelas_pengajar_pengajar` (`id_pengajar`),
  CONSTRAINT `fk_kelas_pengajar_kelas` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_kelas_pengajar_pengajar` FOREIGN KEY (`id_pengajar`) REFERENCES `pengajar` (`id_pengajar`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kelas_pengajar`
--

LOCK TABLES `kelas_pengajar` WRITE;
/*!40000 ALTER TABLE `kelas_pengajar` DISABLE KEYS */;
INSERT INTO `kelas_pengajar` VALUES (32,19,3,'2026-12-08 06:21:37'),(33,20,3,'2026-12-08 06:21:37'),(34,21,3,'2026-12-08 06:21:37'),(35,22,4,'2026-12-08 06:21:37'),(36,23,4,'2026-12-08 06:21:37'),(37,24,4,'2026-12-08 06:21:37'),(38,25,5,'2026-12-08 06:21:37'),(39,13,5,'2026-12-08 06:21:37'),(40,3,5,'2026-12-08 06:21:37');
/*!40000 ALTER TABLE `kelas_pengajar` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kelas_siswa`
--

DROP TABLE IF EXISTS `kelas_siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kelas_siswa` (
  `id_kelas_siswa` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kelas` int(10) unsigned NOT NULL,
  `id_siswa` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id_kelas_siswa`),
  UNIQUE KEY `uq_kelas_siswa` (`id_kelas`,`id_siswa`),
  KEY `fk_kelas_siswa_siswa` (`id_siswa`),
  CONSTRAINT `fk_kelas_siswa_kelas` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_kelas_siswa_siswa` FOREIGN KEY (`id_siswa`) REFERENCES `siswa` (`id_siswa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kelas_siswa`
--

LOCK TABLES `kelas_siswa` WRITE;
/*!40000 ALTER TABLE `kelas_siswa` DISABLE KEYS */;
INSERT INTO `kelas_siswa` VALUES (1,1,1),(4,3,5),(5,3,6),(70,3,7),(24,13,5),(25,13,6),(67,13,7),(44,19,5),(45,19,6),(46,19,7),(47,20,5),(48,20,6),(49,20,7),(50,21,5),(51,21,6),(52,21,7),(53,22,5),(54,22,6),(55,22,7),(56,23,5),(57,23,6),(58,23,7),(59,24,5),(60,24,6),(61,24,7),(62,25,5),(63,25,6),(64,25,7);
/*!40000 ALTER TABLE `kelas_siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kodetb`
--

DROP TABLE IF EXISTS `kodetb`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kodetb` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `role` enum('admin','pengajar','siswa') NOT NULL,
  `kode` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `kode` (`kode`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kodetb`
--

LOCK TABLES `kodetb` WRITE;
/*!40000 ALTER TABLE `kodetb` DISABLE KEYS */;
INSERT INTO `kodetb` VALUES (1,'admin','77'),(2,'pengajar','44'),(3,'siswa','33');
/*!40000 ALTER TABLE `kodetb` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kuis`
--

DROP TABLE IF EXISTS `kuis`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kuis` (
  `id_kuis` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kelas` int(10) unsigned NOT NULL,
  `id_pengajar` int(10) unsigned NOT NULL,
  `judul` varchar(200) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `waktu_mulai` datetime DEFAULT NULL,
  `waktu_selesai` datetime DEFAULT NULL,
  `durasi_menit` smallint(5) unsigned NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'draft',
  `waktu_dibuat` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_kuis`),
  KEY `idx_kuis_kelas` (`id_kelas`),
  KEY `idx_kuis_pengajar` (`id_pengajar`),
  CONSTRAINT `fk_kuis_kelas` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON UPDATE CASCADE,
  CONSTRAINT `fk_kuis_pengajar` FOREIGN KEY (`id_pengajar`) REFERENCES `pengajar` (`id_pengajar`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kuis`
--

LOCK TABLES `kuis` WRITE;
/*!40000 ALTER TABLE `kuis` DISABLE KEYS */;
INSERT INTO `kuis` VALUES (4,3,5,'Kuis Matematika : Sudut Istimewa & Trigonometri','Evaluasi konsep trigonometri dasar, identitas pythagoras, dan persamaan sudut istimewa (Skala 0-100).','2026-11-29 01:09:24','2026-12-15 23:59:00',30,'terbit','2026-11-29 01:09:24'),(5,3,5,'Kuis Matematika : Fungsi Eksponen & Logaritma','Evaluasi bab eksponen dan logaritma kelas XII IPA.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(6,4,4,'Kuis Bahasa Indonesia : Teks Editorial & Kebahasaan','Penilaian pengetahuan tentang struktur teks eksposisi, kalimat efektif, dan EYD V.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(7,5,4,'Kuis PPKn : Ideologi Pancasila & Konstitusi','Evaluasi pemahaman dasar negara dan konstitusi RI.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(8,6,4,'Kuis Bahasa Inggris : Past Tense & Narrative Structure','Tes tata bahasa Past Tense dan pemahaman teks naratif.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(9,7,3,'Kuis Fisika : Hukum Newton & Dinamika Partikel','Kerjakan soal pilihan ganda seputar Hukum I, II, III Newton serta gaya gesek.','2026-11-29 01:09:24','2026-12-15 23:59:00',30,'terbit','2026-11-29 01:09:24'),(10,7,3,'Kuis Fisika : Kinematika Gerak Lurus','Evaluasi GLB dan GLBB SMA.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(11,8,4,'Kuis PAI : Sumber Hukum Islam & Akhlak Mahmudah','Evaluasi materi Al-Qur\'an, Hadits, dan perilaku terpuji.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(12,9,4,'Kuis Bahasa Jawa : Unggah-Ungguh & Sastra','Penilaian pengetahuan tingkat tutur basa dan budaya Jawa.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(13,10,4,'Kuis Seni Budaya : Prinsip & Aliran Seni Rupa','Evaluasi unsur dan prinsip seni rupa.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(14,11,5,'Kuis Informatika : Algoritma & Jaringan Komputer','Evaluasi pemikiran komputasional dan dasar jaringan komputer.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(15,12,5,'Kuis Try Out Matematika Genap','Evaluasi penalaran matematika semester genap.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(16,13,5,'Kuis Akhir Semester XI - Matematika 2025/2026','Rekap evaluasi semester ganjil XI 2025/2026.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(17,14,3,'Kuis Fisika XI Genap 2025/2026','Ujian kompetensi fluida dan termodinamika.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(18,15,4,'Kuis Bahasa Indonesia TA 2024/2025','Evaluasi akhir TA 2024/2025.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(19,16,5,'Kuis Matematika Kelas X - TA 2023/2024','Evaluasi awal masuk SMA Kelas X.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(20,17,5,'Kuis Informatika Kelas X - TA 2023/2024','Ujian kompetensi dasar Informatika X.','2026-11-25 08:00:00','2026-11-27 23:59:00',30,'terbit','2026-11-25 08:00:00'),(21,18,4,'Kuis IPS : Ekonomi & Interaksi Sosial Global','Evaluasi pemahaman konsep ekonomi makro, inflasi, dan perdagangan internasional.','2026-12-05 22:41:36','2026-12-21 23:59:00',30,'terbit','2026-12-05 22:41:36');
/*!40000 ALTER TABLE `kuis` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `login_attempts`
--

DROP TABLE IF EXISTS `login_attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `login_attempts` (
  `id_attempt` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `identifier` varchar(100) NOT NULL,
  `ip_address` varchar(45) NOT NULL,
  `failed_count` int(10) unsigned NOT NULL DEFAULT 0,
  `locked_until` datetime DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id_attempt`),
  UNIQUE KEY `uq_login_attempt_ident_ip` (`identifier`,`ip_address`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `login_attempts`
--

LOCK TABLES `login_attempts` WRITE;
/*!40000 ALTER TABLE `login_attempts` DISABLE KEYS */;
INSERT INTO `login_attempts` VALUES (1,'9999','::1',2,NULL,'2026-12-11 19:37:41');
/*!40000 ALTER TABLE `login_attempts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `materi`
--

DROP TABLE IF EXISTS `materi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `materi` (
  `id_materi` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kelas` int(10) unsigned NOT NULL,
  `id_pengajar` int(10) unsigned NOT NULL,
  `judul` varchar(200) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `pertemuan` tinyint(3) unsigned DEFAULT NULL,
  `tipe` varchar(30) NOT NULL,
  `file` varchar(255) DEFAULT NULL,
  `link` text DEFAULT NULL,
  `waktu_upload` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_materi`),
  KEY `fk_materi_kelas` (`id_kelas`),
  KEY `fk_materi_pengajar` (`id_pengajar`),
  CONSTRAINT `fk_materi_kelas` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_materi_pengajar` FOREIGN KEY (`id_pengajar`) REFERENCES `pengajar` (`id_pengajar`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `materi`
--

LOCK TABLES `materi` WRITE;
/*!40000 ALTER TABLE `materi` DISABLE KEYS */;
INSERT INTO `materi` VALUES (1,1,1,'materi 1',NULL,NULL,'file','materi/45868871430c816ca71a59b1530df6a8.pdf',NULL,'2026-10-16 20:03:00'),(2,1,1,'qadasasasadx',NULL,NULL,'file','materi/182f8e1f7270b5ed7c3acdaff78efc19.pdf',NULL,'2026-11-18 10:30:49'),(3,3,5,'Persamaan Trigonometri Bentuk Linear & Kuadrat','Video pembelajaran Matematika SMA tentang penyelesaian persamaan sinus, cosinus, dan tangen pada interval sudut istimewa (0° - 360°) beserta penerapannya.',1,'video',NULL,'https://www.youtube.com/watch?v=VmWoUFxBwr0','2026-11-21 01:09:24'),(4,3,5,'Fungsi Eksponen, Pertumbuhan & Peluruhan','Pembahasan grafik fungsi eksponen, sifat perpangkatan, serta pemodelan matematika pada kasus pertumbuhan dan peluruhan.',2,'video',NULL,'https://www.youtube.com/watch?v=fj4B6etl8zs','2026-11-21 01:09:24'),(5,3,5,'Modul Ringkasan Matematika SMA & Latihan Terbimbing','Dokumen PDF ringkasan materi, rumus inti, dan contoh soal analisis Matematika SMA tingkat lanjut.',3,'file','materi/45868871430c816ca71a59b1530df6a8.pdf','https://buku.kemendikdasmen.go.id/','2026-11-21 01:09:24'),(6,4,4,'Struktur & Kaidah Kebahasaan Teks Eksposisi','Pembahasan video pembelajaran SMA tentang tesis, argumentasi, penegasan ulang, serta penggunaan konjungsi kausalitas dalam teks eksposisi.',1,'video',NULL,'https://www.youtube.com/watch?v=9RrrgXPHGJk','2026-11-21 01:09:24'),(7,4,4,'Panduan Membaca Kritis & Resensi Karya Ilmiah','Referensi resmi Kemendikdasmen SIBI Buku Teks Bahasa Indonesia SMA Kurikulum Merdeka beserta modul PDF.',2,'teks',NULL,'https://buku.kemendikdasmen.go.id/','2026-11-21 01:09:24'),(8,5,4,'Kedudukan Pancasila sebagai Ideologi & Sumber Hukum','Referensi ensiklopedia Pancasila: sejarah perumusan BPUPK 1 Juni 1945, Pembukaan UUD 1945, dan implementasi nilai sila dalam kehidupan berbangsa.',1,'teks',NULL,'https://id.wikipedia.org/wiki/Pancasila','2026-11-21 01:09:24'),(9,5,4,'Modul Hak dan Kewajiban Warga Negara (PDF)','Bahan bacaan PDF tentang pasal-pasal HAM dalam UUD NRI Tahun 1945 serta penegakan hukum yang berkeadilan.',2,'file','materi/182f8e1f7270b5ed7c3acdaff78efc19.pdf',NULL,'2026-11-21 01:09:24'),(10,6,4,'Narrative Text & Simple Past Tense Grammar','Video pembelajaran GIA Academy membahas generic structure (Orientation, Complication, Resolution) dan language features Narrative Text SMA.',1,'video',NULL,'https://www.youtube.com/watch?v=GRQm4x6GtAo','2026-11-21 01:09:24'),(11,6,4,'Modul Analytical Exposition & Reading Comprehension','Latihan membaca dan menganalisis argumen dalam teks eksposisi bahasa Inggris tingkat SMA.',2,'file','materi/437c580a2f49233778d3cc31b5b94589.pdf',NULL,'2026-11-21 01:09:24'),(12,7,3,'Hukum I Newton (Kelembaman / Inersia)','Video pembelajaran Yufid Edu tentang konsep kelembaman benda dan syarat kesetimbangan gaya Sigma F = 0.',1,'video',NULL,'https://www.youtube.com/watch?v=ej7RvBkcsls','2026-11-21 01:09:24'),(13,7,3,'Hukum II Newton & Analisis Percepatan Benda','Pembahasan hubungan gaya, massa, dan percepatan (F = m . a) pada bidang datar dan katrol bersama Edcent.',2,'video',NULL,'https://www.youtube.com/watch?v=rqaBf1lsTwQ','2026-11-21 01:09:24'),(14,8,4,'Al-Qur\'an dan Hadits sebagai Pedoman Hidup','Video materi PAI SMA kelas 10-12 tentang kedudukan Al-Qur\'an, Hadits, dan Ijtihad sebagai sumber hukum Islam.',1,'video',NULL,'https://www.youtube.com/watch?v=NQ0tkN2nJwU','2026-11-21 01:09:24'),(15,8,4,'Menghiasi Diri dengan Akhlak Terpuji','Pembelajaran pengendalian diri (mujahadah an-nafs), husnuzhan, dan menjauhi sifat tercela.',2,'video',NULL,'https://www.youtube.com/watch?v=puwOQscDMSI','2026-11-21 01:09:24'),(16,9,4,'Unggah-Ungguh Basa & Budaya Jawa','Referensi literasi kebudayaan dan tingkatan tutur bahasa Jawa (Ngoko, Madya, Krama Alus) beserta tata krama berkomunikasi.',1,'teks',NULL,'https://id.wikipedia.org/wiki/Budaya_Jawa','2026-11-21 01:09:24'),(17,10,4,'Unsur Visual & Klasifikasi Seni Rupa Nusantara','Materi pengantar unsur titik, garis, warna, tekstur, serta pembagian seni rupa 2D/3D murni dan terapan.',1,'teks',NULL,'https://id.wikipedia.org/wiki/Seni_rupa','2026-11-21 01:09:24'),(18,11,5,'Algoritma & Berpikir Komputasional','Memahami definisi, ciri keterbatasan & kepastian algoritma serta langkah sistematis pemecahan masalah komputer.',1,'teks',NULL,'https://id.wikipedia.org/wiki/Algoritma','2026-11-21 01:09:24'),(19,11,5,'Arsitektur & Topologi Jaringan Komputer','Mengenal komunikasi client-server, klasifikasi jaringan LAN/MAN/WAN, serta protokol TCP/IP dan keamanan jaringan.',2,'teks',NULL,'https://id.wikipedia.org/wiki/Jaringan_komputer','2026-11-21 01:09:24'),(20,11,5,'Modul Praktikum Basis Data & Web LMS (PDF)','Panduan PDF arsitektur relasional database dan integrasi API web.',3,'file','materi/45868871430c816ca71a59b1530df6a8.pdf',NULL,'2026-11-21 01:09:24'),(21,12,5,'Persiapan Penalaran Matematika UTBK-SNBT','Latihan pemodelan fungsi eksponen & persamaan trigonometri tingkat lanjut.',1,'video',NULL,'https://www.youtube.com/watch?v=dCYUY3lhaik','2026-11-21 01:09:24'),(22,13,5,'Fungsi Eksponen & Grafik Pertumbuhan','Materi kelas XI fungsi eksponen oleh FLASH MATEMATIKA.',1,'video',NULL,'https://www.youtube.com/watch?v=O8Cw4OCM6Vg','2026-11-21 01:09:24'),(23,14,3,'Dinamika Gerak & Hukum II Newton','Arsip video fisika dinamika gerak.',1,'video',NULL,'https://www.youtube.com/watch?v=rqaBf1lsTwQ','2026-11-21 01:09:24'),(24,15,4,'Teks Prosedur & Eksposisi Lanjut','Arsip materi Bahasa Indonesia 2024/2025.',1,'video',NULL,'https://www.youtube.com/watch?v=9RrrgXPHGJk','2026-11-21 01:09:24'),(25,16,5,'Eksponen & Logaritma Kelas X Kurikulum Merdeka','Video m4th-lab tentang bilangan berpangkat dan fungsi eksponen kelas 10 SMA.',1,'video',NULL,'https://www.youtube.com/watch?v=fj4B6etl8zs','2026-11-21 01:09:24'),(26,17,5,'Pengantar Berpikir Komputasional & Algoritma','Referensi Kurikulum Merdeka Informatika Kelas X SMA.',1,'teks',NULL,'https://id.wikipedia.org/wiki/Algoritma','2026-11-21 01:09:24'),(27,18,4,'Catatan Ringkas: Dinamika Ekonomi Makro & Perdagangan Internasional','1. Pengertian Perdagangan Internasional:\nPertukaran barang dan jasa antarnegara atas dasar keunggulan komparatif (David Ricardo) dan keunggulan mutlak (Adam Smith).\n\n2. Faktor Pendorong:\n- Perbedaan sumber daya alam dan penguasaan IPTEK.\n- Efisiensi biaya produksi dan perluasan pasar.\n\n3. Instrumen Kebijakan:\nTarif bea masuk, kuota impor/ekspor, serta kerja sama ekonomi regional (ASEAN/AFTA).',1,'teks',NULL,NULL,'2026-11-27 22:41:36'),(28,19,3,'Pengantar IPA — Kelas X IPA 1','Ringkasan materi pertemuan 1 mata pelajaran IPA untuk Kelas X IPA 1.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.',1,'teks',NULL,NULL,'2026-12-08 06:21:37'),(29,20,3,'Pengantar IPA — Kelas XI IPA 1','Ringkasan materi pertemuan 1 mata pelajaran IPA untuk Kelas XI IPA 1.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.',1,'teks',NULL,NULL,'2026-12-08 06:21:37'),(30,21,3,'Pengantar IPA — Kelas XII IPA 1','Ringkasan materi pertemuan 1 mata pelajaran IPA untuk Kelas XII IPA 1.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.',1,'teks',NULL,NULL,'2026-12-08 06:21:37'),(31,22,4,'Pengantar IPS — Kelas X IPS 1','Ringkasan materi pertemuan 1 mata pelajaran IPS untuk Kelas X IPS 1.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.',1,'teks',NULL,NULL,'2026-12-08 06:21:37'),(32,23,4,'Pengantar IPS — Kelas XI IPS 1','Ringkasan materi pertemuan 1 mata pelajaran IPS untuk Kelas XI IPS 1.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.',1,'teks',NULL,NULL,'2026-12-08 06:21:37'),(33,24,4,'Pengantar IPS — Kelas XII IPS 1','Ringkasan materi pertemuan 1 mata pelajaran IPS untuk Kelas XII IPS 1.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.',1,'teks',NULL,NULL,'2026-12-08 06:21:37'),(34,25,5,'Pengantar Matematika — Kelas X IPA 1','Ringkasan materi pertemuan 1 mata pelajaran Matematika untuk Kelas X IPA 1.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.',1,'teks',NULL,NULL,'2026-12-08 06:21:37');
/*!40000 ALTER TABLE `materi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `materi_selesai`
--

DROP TABLE IF EXISTS `materi_selesai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `materi_selesai` (
  `id_materi_selesai` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_materi` int(10) unsigned NOT NULL,
  `id_siswa` int(10) unsigned NOT NULL,
  `waktu_selesai` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_materi_selesai`),
  UNIQUE KEY `uq_materi_selesai_siswa` (`id_materi`,`id_siswa`),
  KEY `idx_materi_selesai_siswa` (`id_siswa`),
  CONSTRAINT `fk_materi_selesai_materi` FOREIGN KEY (`id_materi`) REFERENCES `materi` (`id_materi`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_materi_selesai_siswa` FOREIGN KEY (`id_siswa`) REFERENCES `siswa` (`id_siswa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `materi_selesai`
--

LOCK TABLES `materi_selesai` WRITE;
/*!40000 ALTER TABLE `materi_selesai` DISABLE KEYS */;
INSERT INTO `materi_selesai` VALUES (1,3,5,'2026-11-26 01:09:24'),(2,3,6,'2026-11-26 01:09:24'),(3,4,5,'2026-11-26 01:09:24'),(4,6,5,'2026-11-26 01:09:24'),(5,6,6,'2026-11-26 01:09:24'),(6,7,5,'2026-11-26 01:09:24'),(7,8,5,'2026-11-26 01:09:24'),(8,8,6,'2026-11-26 01:09:24'),(9,9,6,'2026-11-26 01:09:24'),(10,10,5,'2026-11-26 01:09:24'),(11,10,6,'2026-11-26 01:09:24'),(12,11,5,'2026-11-26 01:09:24'),(13,11,6,'2026-11-26 01:09:24'),(14,12,5,'2026-11-26 01:09:24'),(15,14,5,'2026-11-26 01:09:24'),(16,14,6,'2026-11-26 01:09:24'),(17,15,5,'2026-11-26 01:09:24'),(18,15,6,'2026-11-26 01:09:24'),(19,16,5,'2026-11-26 01:09:24'),(20,16,6,'2026-11-26 01:09:24'),(21,17,5,'2026-11-26 01:09:24'),(22,17,6,'2026-11-26 01:09:24'),(23,18,5,'2026-11-26 01:09:24'),(24,18,6,'2026-11-26 01:09:24'),(25,19,5,'2026-11-26 01:09:24'),(26,21,5,'2026-11-26 01:09:24'),(27,22,5,'2026-11-26 01:09:24'),(28,22,6,'2026-11-26 01:09:24'),(29,23,5,'2026-11-26 01:09:24'),(30,23,6,'2026-11-26 01:09:24'),(31,24,5,'2026-11-26 01:09:24'),(32,24,6,'2026-11-26 01:09:24'),(33,25,5,'2026-11-26 01:09:24'),(34,25,6,'2026-11-26 01:09:24'),(35,26,5,'2026-11-26 01:09:24'),(36,26,6,'2026-11-26 01:09:24'),(37,27,5,'2026-12-02 22:41:36');
/*!40000 ALTER TABLE `materi_selesai` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  `executed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `migration` (`migration`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'001_tugas_kolom_waktu_mulai.sql',1,'2026-09-26 03:12:48'),(2,'002_create_kuis.sql',2,'2026-10-13 02:11:34'),(3,'003_create_soal_kuis.sql',3,'2026-10-13 02:13:03'),(4,'004_create_percobaan_kuis.sql',4,'2026-10-13 02:13:07'),(5,'005_create_jawaban_kuis.sql',5,'2026-10-13 02:13:09'),(6,'006_unik_key_percobaan_kuis.sql',6,'2026-10-13 02:43:50'),(7,'007_email_diadmin_pengajar_siswa.sql',7,'2026-10-20 02:39:17'),(8,'008_create_password_resets.sql',8,'2026-10-24 12:04:08'),(9,'009_unique_key_email.sql',9,'2026-10-24 12:23:03'),(10,'010_buat_tabel_kode.sql',10,'2026-11-01 06:37:32'),(11,'011_create_password_change_token.sql',11,'2026-11-15 09:31:11'),(12,'012_tabel_tahun_ajaran.sql',12,'2026-11-24 03:59:26'),(13,'013_kolom_id_tahun_ajaran_di_tabel_kelas.sql',13,'2026-11-24 03:59:28'),(14,'014_kolom_semester_ditabel_kelas.sql',14,'2026-11-24 04:11:21'),(15,'015_absensi_mode_dan_catatan.sql',15,'2026-11-30 18:09:02'),(16,'016_materi_detail_dan_progres.sql',2,'2026-11-30 18:09:24'),(17,'017_soft_delete_audit_ratelimit.sql',3,'2026-12-07 01:42:13');
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifikasi`
--

DROP TABLE IF EXISTS `notifikasi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifikasi` (
  `id_notifikasi` int(11) NOT NULL AUTO_INCREMENT,
  `role_penerima` enum('admin','pengajar','siswa') NOT NULL,
  `id_penerima` int(11) NOT NULL,
  `judul` varchar(180) NOT NULL,
  `pesan` text NOT NULL,
  `tipe` varchar(40) NOT NULL DEFAULT 'info',
  `tautan` varchar(255) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `dibaca_pada` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_notifikasi`),
  KEY `idx_notif_penerima` (`role_penerima`,`id_penerima`,`is_read`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifikasi`
--

LOCK TABLES `notifikasi` WRITE;
/*!40000 ALTER TABLE `notifikasi` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifikasi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_change_tokens`
--

DROP TABLE IF EXISTS `password_change_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_change_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `role` enum('admin','pengajar','siswa') NOT NULL,
  `id_pengguna` int(10) unsigned NOT NULL,
  `token` char(64) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_password_change_token` (`token`),
  KEY `idx_password_change_pengguna` (`role`,`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_change_tokens`
--

LOCK TABLES `password_change_tokens` WRITE;
/*!40000 ALTER TABLE `password_change_tokens` DISABLE KEYS */;
INSERT INTO `password_change_tokens` VALUES (9,'pengajar',4,'49586ddee896d7a75535385b07905aa6c05a88c40ef69f7a4720514cb108ebf5','2026-12-11 12:22:06');
/*!40000 ALTER TABLE `password_change_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengajar`
--

DROP TABLE IF EXISTS `pengajar`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengajar` (
  `id_pengajar` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `kode_pengajar` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `deleted_at` datetime DEFAULT NULL,
  `foto_profil` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_pengajar`),
  UNIQUE KEY `kode_pengajar` (`kode_pengajar`),
  UNIQUE KEY `unique_email_pengajar` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengajar`
--

LOCK TABLES `pengajar` WRITE;
/*!40000 ALTER TABLE `pengajar` DISABLE KEYS */;
INSERT INTO `pengajar` VALUES (1,'4444','pengajar','$2y$10$F1cEW2EPQLQekyvneuQ79eAKRwNrzc6a0J5LAsUZa7RsPJ/pT64pC',NULL,0,'2026-12-07 22:41:36',NULL),(3,'4400','Ibu Nur (Guru IPA)','$2y$10$cbRqLSoHj3.cOWyOCP/FN.VK7djAzXtd.8PtxZne4QtR0q6nUUds6','ibu.nur@lms.sch.id',1,NULL,NULL),(4,'4401','Ibu Nia (Guru IPS)','$2y$10$WJB3Mk6oJpsfdWt89vcuMeNH3wSrRJlgDAcvHjwlw./5UDS6ZXL4G','ibu.nia@lms.sch.id',1,NULL,NULL),(5,'4402','Pak Ito (Guru Matematika)','$2y$10$yifdSCJYc1jMd0O0FE5fYu6Qss/1dh9YjHt98H63KHmfP8WdmIF3i','pak.ito@lms.sch.id',1,NULL,NULL);
/*!40000 ALTER TABLE `pengajar` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengumpulan_tugas`
--

DROP TABLE IF EXISTS `pengumpulan_tugas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengumpulan_tugas` (
  `id_pengumpulan` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_tugas` int(10) unsigned NOT NULL,
  `id_siswa` int(10) unsigned NOT NULL,
  `file` varchar(255) DEFAULT NULL,
  `teks` text DEFAULT NULL,
  `waktu_upload` datetime NOT NULL DEFAULT current_timestamp(),
  `waktu_pengumpulan` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_pengumpulan`),
  UNIQUE KEY `uq_pengumpulan_siswa_tugas` (`id_tugas`,`id_siswa`),
  KEY `fk_pengumpulan_siswa` (`id_siswa`),
  CONSTRAINT `fk_pengumpulan_siswa` FOREIGN KEY (`id_siswa`) REFERENCES `siswa` (`id_siswa`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_pengumpulan_tugas` FOREIGN KEY (`id_tugas`) REFERENCES `tugas` (`id_tugas`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengumpulan_tugas`
--

LOCK TABLES `pengumpulan_tugas` WRITE;
/*!40000 ALTER TABLE `pengumpulan_tugas` DISABLE KEYS */;
INSERT INTO `pengumpulan_tugas` VALUES (1,2,1,'pengumpulan_tugas/a545c39f65eb1ed33fa11279c7129c51.pdf',NULL,'2026-11-18 10:40:11','2026-11-18 10:40:11'),(2,4,5,'tugas/1f652e772991ab596435f7dcfe53cd0d.pdf','Fungsi f(x)=2^x memiliki domain seluruh bilangan real R, range (0, infinity), melalui titik (0,1), dan asimtot datar y=0.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(3,4,6,'tugas/1f652e772991ab596435f7dcfe53cd0d.pdf','Fungsi f(x)=2^x memiliki domain seluruh bilangan real R, range (0, infinity), melalui titik (0,1), dan asimtot datar y=0.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(4,6,5,NULL,'Fakta ditandai data kuantitatif terverifikasi tanggal/angka; opini ditandai verba modalitas seperti sebaiknya dan menurut penulis.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(5,6,6,NULL,'Fakta ditandai data kuantitatif terverifikasi tanggal/angka; opini ditandai verba modalitas seperti sebaiknya dan menurut penulis.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(6,7,5,NULL,'Musyawarah mufakat dalam pemilihan ketua OSIS dan penyusunan tata tertib kelas mencerminkan prinsip kerakyatan yang dipimpin oleh hikmat kebijaksanaan.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(7,7,6,NULL,'Musyawarah mufakat dalam pemilihan ketua OSIS dan penyusunan tata tertib kelas mencerminkan prinsip kerakyatan yang dipimpin oleh hikmat kebijaksanaan.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(8,8,5,'tugas/b1bd11ea5be44674625d6ae9412e5534.pdf','Last semester, our class visited the national science museum and observed classical mechanics experiments together.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(9,8,6,'tugas/b1bd11ea5be44674625d6ae9412e5534.pdf','Last semester, our class visited the national science museum and observed classical mechanics experiments together.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(10,9,5,'tugas/c7e31c06e6e9f12a26f299afecf16699.pdf','Berdasarkan rumus a = F / m, percepatan benda adalah 10 N / 2 kg = 5 m/s².','2026-11-26 01:09:24','2026-11-26 01:09:24'),(11,9,6,'tugas/c7e31c06e6e9f12a26f299afecf16699.pdf','Berdasarkan rumus a = F / m, percepatan benda adalah 10 N / 2 kg = 5 m/s².','2026-11-26 01:09:24','2026-11-26 01:09:24'),(12,10,5,NULL,'Melakukan verifikasi kebenaran berita sebelum menyebarkan, menjaga lisan/tulisan agar tidak ghibah, dan menghormati pendapat sesama.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(13,10,6,NULL,'Melakukan verifikasi kebenaran berita sebelum menyebarkan, menjaga lisan/tulisan agar tidak ghibah, dan menghormati pendapat sesama.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(14,11,5,NULL,'Sugeng enjang Pak Guru, kepareng kula matur bilih tugas sampun kula kumpulaken.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(15,11,6,NULL,'Sugeng enjang Pak Guru, kepareng kula matur bilih tugas sampun kula kumpulaken.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(16,12,5,NULL,'Seni rupa murni mengutamakan ekspresi estetika (lukisan/patung), sedangkan seni terapan memadukan keindahan dan fungsi pakai (batik, keramik, kriya).','2026-11-26 01:09:24','2026-11-26 01:09:24'),(17,12,6,NULL,'Seni rupa murni mengutamakan ekspresi estetika (lukisan/patung), sedangkan seni terapan memadukan keindahan dan fungsi pakai (batik, keramik, kriya).','2026-11-26 01:09:24','2026-11-26 01:09:24'),(18,15,5,NULL,'Determinan matriks 2x2 adalah ad - bc.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(19,15,6,NULL,'Determinan matriks 2x2 adalah ad - bc.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(20,16,5,NULL,'Usaha pada proses isobarik W = P * delta V.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(21,16,6,NULL,'Usaha pada proses isobarik W = P * delta V.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(22,17,5,NULL,'Teks prosedur terdiri dari tujuan, alat/bahan, dan langkah-langkah sistematis.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(23,17,6,NULL,'Teks prosedur terdiri dari tujuan, alat/bahan, dan langkah-langkah sistematis.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(24,18,5,NULL,'Himpunan penyelesaian |2x - 4| = 6 adalah {-1, 5}.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(25,18,6,NULL,'Himpunan penyelesaian |2x - 4| = 6 adalah {-1, 5}.','2026-11-26 01:09:24','2026-11-26 01:09:24'),(26,19,5,NULL,'Simbol belah ketupat digunakan untuk percabangan kondisi (decision).','2026-11-26 01:09:24','2026-11-26 01:09:24'),(27,19,6,NULL,'Simbol belah ketupat digunakan untuk percabangan kondisi (decision).','2026-11-26 01:09:24','2026-11-26 01:09:24');
/*!40000 ALTER TABLE `pengumpulan_tugas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `percobaan_kuis`
--

DROP TABLE IF EXISTS `percobaan_kuis`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `percobaan_kuis` (
  `id_percobaan` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kuis` int(10) unsigned NOT NULL,
  `id_siswa` int(10) unsigned NOT NULL,
  `nomor_percobaan` smallint(5) unsigned NOT NULL DEFAULT 1,
  `waktu_mulai` datetime NOT NULL DEFAULT current_timestamp(),
  `waktu_selesai` datetime DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'berlangsung',
  `nilai_otomatis` decimal(8,2) unsigned NOT NULL DEFAULT 0.00,
  `nilai_manual` decimal(8,2) unsigned NOT NULL DEFAULT 0.00,
  `nilai_total` decimal(8,2) unsigned DEFAULT NULL,
  PRIMARY KEY (`id_percobaan`),
  UNIQUE KEY `uq_percobaan_siswa` (`id_kuis`,`id_siswa`,`nomor_percobaan`),
  UNIQUE KEY `uq_kuis_siswa` (`id_kuis`,`id_siswa`),
  KEY `idx_percobaan_siswa` (`id_siswa`),
  CONSTRAINT `fk_percobaan_kuis` FOREIGN KEY (`id_kuis`) REFERENCES `kuis` (`id_kuis`) ON UPDATE CASCADE,
  CONSTRAINT `fk_percobaan_siswa` FOREIGN KEY (`id_siswa`) REFERENCES `siswa` (`id_siswa`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `percobaan_kuis`
--

LOCK TABLES `percobaan_kuis` WRITE;
/*!40000 ALTER TABLE `percobaan_kuis` DISABLE KEYS */;
INSERT INTO `percobaan_kuis` VALUES (1,5,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(2,5,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(3,6,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',80.00,0.00,80.00),(4,6,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',80.00,0.00,80.00),(5,7,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(6,7,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(7,8,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(8,8,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(9,10,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(10,10,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(11,11,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(12,11,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(13,12,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(14,12,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(15,13,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(16,13,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(17,14,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(18,14,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(19,15,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',50.00,0.00,50.00),(20,15,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',50.00,0.00,50.00),(21,16,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(22,16,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(23,17,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(24,17,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',50.00,0.00,50.00),(25,18,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(26,18,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(27,19,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(28,19,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',75.00,0.00,75.00),(29,20,5,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00),(30,20,6,1,'2026-11-25 08:00:00','2026-11-26 01:09:24','selesai',100.00,0.00,100.00);
/*!40000 ALTER TABLE `percobaan_kuis` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rekapan_nilai`
--

DROP TABLE IF EXISTS `rekapan_nilai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `rekapan_nilai` (
  `id_rekapan` int(11) NOT NULL AUTO_INCREMENT,
  `id_kelas` int(11) NOT NULL,
  `id_siswa` int(11) NOT NULL,
  `id_pengajar` int(11) NOT NULL,
  `nilai_tugas` decimal(5,2) NOT NULL DEFAULT 0.00,
  `nilai_kuis` decimal(5,2) NOT NULL DEFAULT 0.00,
  `nilai_keaktifan` decimal(5,2) NOT NULL DEFAULT 0.00,
  `nilai_akhir` decimal(5,2) NOT NULL DEFAULT 0.00,
  `catatan` varchar(255) DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id_rekapan`),
  UNIQUE KEY `uniq_rekap_kelas_siswa` (`id_kelas`,`id_siswa`),
  KEY `idx_rekap_siswa` (`id_siswa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rekapan_nilai`
--

LOCK TABLES `rekapan_nilai` WRITE;
/*!40000 ALTER TABLE `rekapan_nilai` DISABLE KEYS */;
/*!40000 ALTER TABLE `rekapan_nilai` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `siswa`
--

DROP TABLE IF EXISTS `siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `siswa` (
  `id_siswa` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `kode_siswa` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `deleted_at` datetime DEFAULT NULL,
  `foto_profil` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_siswa`),
  UNIQUE KEY `kode_siswa` (`kode_siswa`),
  UNIQUE KEY `unique_email_siswa` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `siswa`
--

LOCK TABLES `siswa` WRITE;
/*!40000 ALTER TABLE `siswa` DISABLE KEYS */;
INSERT INTO `siswa` VALUES (1,'3333','siswa','$2y$10$BPA7xi3p1AkyqQ9T6gEa6eym4w0T/m57Wael2LDvCK7K8YLh284Fi',NULL,0,'2026-12-08 06:21:37',NULL),(2,'3311','siswa siswa','$2y$10$3TU7MhSnvQ3vvykGm8U6D.9EiRfD7peXq5zekQgBbbFl.ErSO4PqC','tdoctor854@gmail.com',0,'2026-12-08 06:21:37',NULL),(5,'3300','Akbar','$2y$10$o0xVFZemuWBSWDRuv2wk6OvJnXlJTOcOJUBz3v1CtBo1M7dt.gOUO','maxakbar19@gmail.com',1,NULL,NULL),(6,'3301','Budi Santoso','$2y$10$FZzk0XHCk9lmdv.R5PxWg.F2QVceDATOl9FdnUCWnbGhNzkt8d8dK','budisansss@gmail.com',1,NULL,NULL),(7,'3302','Citra Lestari','$2y$10$UAp7z3UeS51tF1rsw7Y6i.VVZn2AqTl435DioMMtG5S9sgAqnAzzi','citra.lestari@lms.sch.id',1,NULL,NULL);
/*!40000 ALTER TABLE `siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `soal_kuis`
--

DROP TABLE IF EXISTS `soal_kuis`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `soal_kuis` (
  `id_soal` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kuis` int(10) unsigned NOT NULL,
  `tipe_soal` varchar(20) NOT NULL,
  `soal` text NOT NULL,
  `pilihan_a` text DEFAULT NULL,
  `pilihan_b` text DEFAULT NULL,
  `pilihan_c` text DEFAULT NULL,
  `pilihan_d` text DEFAULT NULL,
  `kunci_jawaban` char(1) DEFAULT NULL,
  `poin` decimal(6,2) unsigned NOT NULL DEFAULT 1.00,
  `urutan` smallint(5) unsigned NOT NULL,
  PRIMARY KEY (`id_soal`),
  UNIQUE KEY `uq_soal_kuis_urutan` (`id_kuis`,`urutan`),
  CONSTRAINT `fk_soal_kuis` FOREIGN KEY (`id_kuis`) REFERENCES `kuis` (`id_kuis`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `soal_kuis`
--

LOCK TABLES `soal_kuis` WRITE;
/*!40000 ALTER TABLE `soal_kuis` DISABLE KEYS */;
INSERT INTO `soal_kuis` VALUES (5,4,'pilihan_ganda','Nilai dari sin(30°) + cos(60°) adalah...','1','1/2','√3','0','A',25.00,1),(6,4,'pilihan_ganda','Nilai tan(45°) pada kuadran I sama dengan...','0','1','√3','1/2 √2','B',25.00,2),(7,4,'pilihan_ganda','Jika sin(x) = 1/2 untuk 0° ≤ x ≤ 90°, maka nilai x adalah...','15°','45°','30°','60°','C',25.00,3),(8,4,'pilihan_ganda','Identitas dasar trigonometri yang selalu bernilai benar adalah...','sin²x + cos²x = 1','sin x + cos x = 1','tan x = cos x / sin x','sin²x - cos²x = 1','A',25.00,4),(9,5,'pilihan_ganda','Nilai dari 2⁵ adalah...','16','32','64','10','B',25.00,1),(10,5,'pilihan_ganda','Nilai ²log(8) sama dengan...','3','4','2','8','A',25.00,2),(11,5,'pilihan_ganda','Untuk semua a ≠ 0, nilai a⁰ adalah...','0','a','1','-1','C',25.00,3),(12,5,'pilihan_ganda','Titik potong grafik y = 3ˣ dengan sumbu Y adalah...','(0, 3)','(1, 0)','(3, 0)','(0, 1)','D',25.00,4),(13,6,'pilihan_ganda','Bagian pembuka teks eksposisi yang memuat sudut pandang penulis disebut...','Tesis','Koda','Orientasi','Abstrak','A',20.00,1),(14,6,'pilihan_ganda','Kata baku sesuai KBBI berikut ini adalah...','Aktifitas','Aktivitas','Apotik','Analisa','B',20.00,2),(15,6,'pilihan_ganda','Paragraf yang kalimat utamanya di awal disebut paragraf...','Induktif','Campuran','Deduktif','Naratif','C',20.00,3),(16,6,'pilihan_ganda','Penulisan tanda baca yang benar pada kalimat langsung terdapat pada...','Kata Ibu: saya berangkat.','\"Saya siap belajar,\" ujar Akbar.','Ibu bertanya \"Kapan pulang\"','Dia berkata; saya hadir.','B',20.00,4),(17,6,'pilihan_ganda','Tujuan utama teks eksposisi adalah...','Menghibur pembaca','Memaparkan informasi dan gagasan objektif','Menggambarkan objek secara inderawi','Menceritakan kronologi tokoh','B',20.00,5),(18,7,'pilihan_ganda','Hari Lahir Pancasila diperingati setiap tanggal...','17 Agustus','1 Juni','28 Oktober','10 November','B',25.00,1),(19,7,'pilihan_ganda','Rumusan sah Pancasila terdapat dalam Pembukaan UUD 1945 alinea...','Pertama','Kedua','Ketiga','Keempat','D',25.00,2),(20,7,'pilihan_ganda','Semboyan Bhinneka Tunggal Ika berasal dari kitab...','Sutasoma','Negarakertagama','Pararaton','Arjunawiwaha','A',25.00,3),(21,7,'pilihan_ganda','Sistem pemerintahan negara Indonesia menurut UUD 1945 adalah...','Monarki','Parlementer','Presidensial','Serikat','C',25.00,4),(22,8,'pilihan_ganda','The generic structure of Narrative Text begins with...','Orientation','Resolution','Reiteration','Arguments','A',25.00,1),(23,8,'pilihan_ganda','Yesterday, we ___ the physics assignment before the deadline.','submit','submitted','submitting','submits','B',25.00,2),(24,8,'pilihan_ganda','Which verb form is irregular past tense (V2)?','Walked','Played','Wrote','Studied','C',25.00,3),(25,8,'pilihan_ganda','The social function of narrative text is to...','Explain natural phenomena','Entertain the readers','Persuade buyers','Describe steps in order','B',25.00,4),(26,9,'pilihan_ganda','Satuan SI untuk besaran gaya adalah...','Joule','Watt','Newton','Pascal','C',25.00,1),(27,9,'pilihan_ganda','Sebuah benda bermassa 4 kg diberi gaya 20 N. Percepatan benda adalah...','5 m/s²','80 m/s²','4 m/s²','16 m/s²','A',25.00,2),(28,9,'pilihan_ganda','Sifat benda untuk mempertahankan keadaan diam atau gerak lurus beraturan disebut...','Impuls','Inersia (Kelembaman)','Momentum','Gravitasi','B',25.00,3),(29,9,'pilihan_ganda','Pasangan gaya aksi-reaksi pada Hukum III Newton memiliki ciri...','Bekerja pada benda yang sama','Besar sama, arah sama','Besar berbeda, berlawanan arah','Besar sama, berlawanan arah, beda benda','D',25.00,4),(30,10,'pilihan_ganda','Gerak dengan kecepatan konstan dan percepatan nol disebut...','GLB','GLBB','Gerak Melingkar','Gerak Parabola','A',25.00,1),(31,10,'pilihan_ganda','Mobil bergerak 20 m/s selama 10 detik. Jarak tempuhnya adalah...','2 m','30 m','200 m','100 m','C',25.00,2),(32,10,'pilihan_ganda','Percepatan gravitasi standar dekat permukaan bumi sekitar...','5 m/s²','9,8 m/s²','15 m/s²','20 m/s²','B',25.00,3),(33,10,'pilihan_ganda','Satuan percepatan dalam SI adalah...','m/s','m/s²','km/jam','s/m','B',25.00,4),(34,11,'pilihan_ganda','Sumber hukum Islam yang paling utama adalah...','Qiyas','Al-Qur\'an','Ijma\'','Urf','B',25.00,1),(35,11,'pilihan_ganda','Sikap berbaik sangka kepada Allah dan sesama disebut...','Husnuzhan','Suudzan','Takabur','Ghadhab','A',25.00,2),(36,11,'pilihan_ganda','Menahan diri dari amarah dan hawa nafsu dikenal dengan...','Hasad','Mujahadah an-nafs','Ria','Israf','B',25.00,3),(37,11,'pilihan_ganda','Mengecek kebenaran informasi sebelum menyebarkannya disebut...','Tawakal','Ikhlas','Tabayyun','Qanaah','C',25.00,4),(38,12,'pilihan_ganda','Tingkatan bahasa Jawa paling halus kepada orang tua/guru adalah...','Ngoko Lugu','Krama Inggil / Alus','Ngoko Alus','Basa Kasar','B',25.00,1),(39,12,'pilihan_ganda','Kata krama inggil dari \"makan\" adalah...','Nedha','Dhahar','Mangan','Ngunjuk','B',25.00,2),(40,12,'pilihan_ganda','Kata \"minum\" dalam basa krama inggil disebut...','Ngunjuk','Ngombe','Sare','Tindak','A',25.00,3),(41,12,'pilihan_ganda','Puisi tradisional Jawa yang terikat guru gatra, guru wilangan, guru lagu disebut...','Geguritan','Tembang Macapat','Parikan','Cangkriman','B',25.00,4),(42,13,'pilihan_ganda','Karya seni rupa yang memiliki ukuran panjang, lebar, dan tinggi/volume adalah...','2 Dimensi','3 Dimensi','Seni Grafis','Seni Ilustrasi','B',25.00,1),(43,13,'pilihan_ganda','Batik, keramik, dan ukiran mebel termasuk ke dalam seni rupa...','Murni','Terapan','Abstrak','Kontemporer','B',25.00,2),(44,13,'pilihan_ganda','Warna primer terdiri dari...','Merah, Kuning, Biru','Hijau, Ungu, Oranye','Hitam, Putih, Abu','Biru, Hijau, Cokelat','A',25.00,3),(45,13,'pilihan_ganda','Tokoh pelukis yang mempopulerkan istilah seni rupa di Indonesia adalah...','Raden Saleh','S. Sudjojono','Affandi','Basuki Abdullah','B',25.00,4),(46,14,'pilihan_ganda','Istilah algoritma berasal dari nama matematikawan Muslim terkenal yaitu...','Ibnu Sina','Al-Khwarizmi','Al-Farabi','Al-Biruni','B',25.00,1),(47,14,'pilihan_ganda','Jaringan komputer yang mencakup area satu gedung atau sekolah disebut...','WAN','MAN','LAN','PAN','C',25.00,2),(48,14,'pilihan_ganda','Dalam arsitektur jaringan, pihak yang menyediakan layanan disebut...','Client','Server','Switch','Modem','B',25.00,3),(49,14,'pilihan_ganda','Protokol standar untuk mengamankan komunikasi halaman web terenkripsi adalah...','HTTP','FTP','HTTPS','TELNET','C',25.00,4),(50,15,'pilihan_ganda','Jika 2ˣ = 16, maka x + 3 = ...','7','4','8','5','A',50.00,1),(51,15,'pilihan_ganda','Nilai cos(0°) adalah...','0','1','-1','1/2','B',50.00,2),(52,16,'pilihan_ganda','Determinan [[2,1],[3,4]] adalah...','5','11','8','2','A',25.00,1),(53,16,'pilihan_ganda','Turunan pertama f(x)=3x² adalah...','3x','6x','6','x²','B',25.00,2),(54,16,'pilihan_ganda','Nilai log₁₀(100) = ...','1','2','10','100','B',25.00,3),(55,16,'pilihan_ganda','Gradien garis y = 4x - 7 adalah...','-7','4','7','1','B',25.00,4),(56,17,'pilihan_ganda','Tekanan hidrostatis dirumuskan sebagai...','ρ.g.h','m.g.h','F.s','m.v','A',50.00,1),(57,17,'pilihan_ganda','Satuan suhu mutlak SI adalah...','Celcius','Kelvin','Fahrenheit','Reamur','B',50.00,2),(58,18,'pilihan_ganda','Ciri kalimat imperatif adalah...','Menanyakan informasi','Memerintah / meminta melakukan tindakan','Menyatakan keraguan','Menceritakan masa lalu','B',50.00,1),(59,18,'pilihan_ganda','Struktur penutup teks eksposisi adalah...','Penegasan Ulang','Orientasi','Klimaks','Komplikasi','A',50.00,2),(60,19,'pilihan_ganda','Himpunan penyelesaian 2x + 3 = 11 adalah...','4','3','5','7','A',25.00,1),(61,19,'pilihan_ganda','Nilai |-7| adalah...','-7','7','0','1','B',25.00,2),(62,19,'pilihan_ganda','Hasil dari 3² x 3³ adalah...','3⁵','3⁶','9⁵','6⁵','A',25.00,3),(63,19,'pilihan_ganda','Akar kuadrat dari 144 adalah...','11','12','13','14','B',25.00,4),(64,20,'pilihan_ganda','Empat pilar berpikir komputasional meliputi dekomposisi, pengenalan pola, abstraksi, dan...','Algoritma','Kompilasi','Enkripsi','Rendering','A',50.00,1),(65,20,'pilihan_ganda','Perangkat keras otak pemrosesan komputer adalah...','RAM','CPU','SSD','GPU','B',50.00,2),(66,21,'pilihan_ganda','Teori keunggulan komparatif dalam perdagangan internasional dikemukakan oleh...','David Ricardo','Karl Marx','J.M. Keynes','Irving Fisher','A',25.00,1),(67,21,'pilihan_ganda','Kebijakan pembatasan jumlah fisik barang yang boleh diimpor disebut...','Subsidi','Kuota Impor','Dumping','Embargo','B',25.00,2),(68,21,'pilihan_ganda','Lembaga negara yang berwenang menjaga stabilitas nilai rupiah di Indonesia adalah...','BPS','Bank Indonesia','Kemenkeu','Bappenas','B',25.00,3),(69,21,'pilihan_ganda',' Kerja sama ekonomi di kawasan Asia Tenggara berada di bawah naungan organisasi...','UNI EROPA','NAFTA','ASEAN','OPEC','C',25.00,4);
/*!40000 ALTER TABLE `soal_kuis` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tahun_ajaran`
--

DROP TABLE IF EXISTS `tahun_ajaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tahun_ajaran` (
  `id_tahun_ajaran` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama_tahun_ajaran` varchar(20) NOT NULL,
  `tanggal_mulai` date NOT NULL,
  `tanggal_selesai` date NOT NULL,
  `status` enum('aktif','nonaktif') NOT NULL DEFAULT 'nonaktif',
  `dibuat_pada` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id_tahun_ajaran`),
  UNIQUE KEY `nama_tahun_ajaran` (`nama_tahun_ajaran`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tahun_ajaran`
--

LOCK TABLES `tahun_ajaran` WRITE;
/*!40000 ALTER TABLE `tahun_ajaran` DISABLE KEYS */;
INSERT INTO `tahun_ajaran` VALUES (9,'2026/2027 Ganjil','2026-07-13','2026-12-20','aktif','2026-12-08 06:21:37'),(10,'2025/2026 Genap','2026-01-05','2026-06-19','nonaktif','2026-12-08 06:21:37'),(11,'2025/2026 Ganjil','2025-07-14','2025-12-19','nonaktif','2026-12-08 06:21:37'),(12,'2024/2025 Genap','2025-01-06','2025-06-20','nonaktif','2026-12-08 06:21:37');
/*!40000 ALTER TABLE `tahun_ajaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tugas`
--

DROP TABLE IF EXISTS `tugas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tugas` (
  `id_tugas` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `id_kelas` int(10) unsigned NOT NULL,
  `id_pengajar` int(10) unsigned NOT NULL,
  `judul` varchar(200) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `file` varchar(255) DEFAULT NULL,
  `deadline` datetime NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'terbuka',
  `waktu_dibuat` datetime NOT NULL DEFAULT current_timestamp(),
  `waktu_mulai` datetime NOT NULL,
  PRIMARY KEY (`id_tugas`),
  KEY `fk_tugas_kelas` (`id_kelas`),
  KEY `fk_tugas_pengajar` (`id_pengajar`),
  CONSTRAINT `fk_tugas_kelas` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_tugas_pengajar` FOREIGN KEY (`id_pengajar`) REFERENCES `pengajar` (`id_pengajar`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tugas`
--

LOCK TABLES `tugas` WRITE;
/*!40000 ALTER TABLE `tugas` DISABLE KEYS */;
INSERT INTO `tugas` VALUES (1,1,1,'tugas 1','hbzhkbzkbzjnabja',NULL,'2026-10-16 21:03:00','terbuka','2026-10-16 20:04:29','2026-10-16 20:03:00'),(2,1,1,'aaaaaaaaa',NULL,'tugas/51ac6acc52abd6e023faab3c1d408e2d.pdf','2026-11-18 22:23:00','tertutup','2026-11-18 10:23:29','2026-11-18 10:23:00'),(3,3,5,'Latihan Soal Persamaan Trigonometri Sudut Istimewa','Selesaikan 5 soal himpunan penyelesaian persamaan sin(x) dan cos(x) pada interval 0° <= x <= 360°, lalu unggah jawaban dalam bentuk PDF atau ketik langsung langkah penyelesaiannya.','tugas/0db30f0da8fc1ca6b73b0e57c177be11.pdf','2026-12-03 23:59:00','terbuka','2026-11-29 01:09:24','2026-11-29 01:09:24'),(4,3,5,'Analisis Grafik Fungsi Eksponen','Buatlah sketsa dan analisis domain, range, serta asimtot fungsi eksponen f(x) = 2^x.','tugas/1f652e772991ab596435f7dcfe53cd0d.pdf','2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(5,4,4,'Tugas Resume Struktur Teks Eksposisi','Identifikasi bagian Tesis, Rangkaian Argumen, dan Penegasan Ulang dari artikel ilmiah populer pilihan Anda.','tugas/51ac6acc52abd6e023faab3c1d408e2d.pdf','2026-12-08 23:59:00','terbuka','2026-11-29 01:09:24','2026-11-29 01:09:24'),(6,4,4,'Analisis Kalimat Fakta dan Opini Editorial','Klasifikasikan minimal 5 kalimat fakta dan 5 kalimat opini dari tajuk rencana surat kabar nasional.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(7,5,4,'Studi Kasus Pelaksanaan Demokrasi Pancasila','Tuliskan ringkasan contoh implementasi Sila ke-4 Pancasila di lingkungan sekolah.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(8,6,4,'Essay Writing: Unforgettable Educational Experience','Write a short 2-paragraph recount essay using Simple Past Tense.','tugas/b1bd11ea5be44674625d6ae9412e5534.pdf','2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(9,7,3,'Laporan Praktikum Hukum II Newton & Gerak Lurus','Laporkan hasil pengukuran percepatan benda bermassa 2 kg saat ditarik gaya 10 N.','tugas/c7e31c06e6e9f12a26f299afecf16699.pdf','2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(10,8,4,'Refleksi Penerapan Akhlak Mulia dalam Kehidupan Digital','Jelaskan 3 adab bermedia sosial yang sesuai prinsip tabayyun dalam Islam.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(11,9,4,'Dialog Pacelathon Basa Krama Inggil','Susun percakapan singkat siswa dan guru menggunakan unggah-ungguh krama alus yang santun.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(12,10,4,'Apresiasi Karya Seni Rupa Dua & Tiga Dimensi','Bandingkan nilai estetika karya seni rupa murni dan terapan di Indonesia.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(13,11,5,'Perancangan Flowchart Sistem Login Pengguna','Buatlah pseudocode dan alur flowchart verifikasi kode dan password pada sistem informasi sekolah.',NULL,'2026-12-08 23:59:00','terbuka','2026-11-29 01:09:24','2026-11-29 01:09:24'),(14,12,5,'Try Out Mandiri Penalaran Matematika Paket 1','Kerjakan paket latihan penalaran kuantitatif untuk persiapan ujian akhir SMA.',NULL,'2026-12-15 23:59:00','terbuka','2026-11-29 01:09:24','2026-11-29 01:09:24'),(15,13,5,'Tugas Matriks & Transformasi Geometri','Arsip tugas semester ganjil 2025/2026.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(16,14,3,'Laporan Termodinamika XI IPA','Arsip laporan praktikum fisika 2025/2026.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(17,15,4,'Menulis Teks Prosedur Kompleks','Arsip tugas Bahasa Indonesia TA 2024/2025.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(18,16,5,'Latihan Persamaan Linear & Nilai Mutlak Kelas X','Arsip tugas Kelas X IPA 1 tahun ajaran 2023/2024.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(19,17,5,'Praktikum Flowchart Dasar Kelas X','Arsip praktikum Informatika Kelas X TA 2023/2024.',NULL,'2026-11-30 23:59:00','terbuka','2026-11-21 01:09:24','2026-11-21 01:09:24'),(20,18,4,'Analisis Dampak Perdagangan Internasional terhadap UMKM Lokal','Susunlah esai analisis 2 paragraf mengenai strategi UMKM Indonesia menghadapi pasar bebas ASEAN.',NULL,'2026-12-14 23:59:00','terbuka','2026-12-05 22:41:36','2026-12-05 22:41:36'),(21,7,3,'Fisika 1','kerjakan soal',NULL,'2026-12-09 06:51:00','terbuka','2026-12-07 23:46:38','2026-12-08 02:48:00'),(22,19,3,'Latihan IPA Bab 1 (Kelas X IPA 1)','Kerjakan soal latihan IPA sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(23,20,3,'Latihan IPA Bab 1 (Kelas XI IPA 1)','Kerjakan soal latihan IPA sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(24,21,3,'Latihan IPA Bab 1 (Kelas XII IPA 1)','Kerjakan soal latihan IPA sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(25,22,4,'Latihan IPS Bab 1 (Kelas X IPS 1)','Kerjakan soal latihan IPS sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(26,23,4,'Latihan IPS Bab 1 (Kelas XI IPS 1)','Kerjakan soal latihan IPS sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(27,24,4,'Latihan IPS Bab 1 (Kelas XII IPS 1)','Kerjakan soal latihan IPS sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(28,25,5,'Latihan Matematika Bab 1 (Kelas X IPA 1)','Kerjakan soal latihan Matematika sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(29,13,5,'Latihan Matematika Bab 1 (Kelas XI IPA 1)','Kerjakan soal latihan Matematika sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37'),(30,3,5,'Latihan Matematika Bab 1 (Kelas XII IPA 1)','Kerjakan soal latihan Matematika sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.',NULL,'2026-12-13 23:59:00','terbuka','2026-12-08 06:21:37','2026-12-08 04:21:37');
/*!40000 ALTER TABLE `tugas` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-11 19:46:12
