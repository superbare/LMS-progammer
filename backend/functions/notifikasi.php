<?php

/**
 * Helper Notifikasi Lintas Peran (Admin, Pengajar, Siswa).
 */

function createNotification(
    PDO $pdo,
    string $role,
    int $userId,
    string $judul,
    string $pesan,
    string $tipe = 'info',
    ?string $tautan = null
): void {
    $stmt = $pdo->prepare(
        "INSERT INTO notifikasi (role_penerima, id_penerima, judul, pesan, tipe, tautan)
         VALUES (:role, :uid, :judul, :pesan, :tipe, :tautan)"
    );
    $stmt->execute([
        ':role'   => $role,
        ':uid'    => $userId,
        ':judul'  => mb_substr(trim($judul), 0, 180),
        ':pesan'  => trim($pesan),
        ':tipe'   => mb_substr(trim($tipe), 0, 40),
        ':tautan' => $tautan,
    ]);
}

function notifyClassStudents(
    PDO $pdo,
    int $idKelas,
    string $judul,
    string $pesan,
    string $tipe = 'info',
    ?string $tautan = null
): void {
    $stmt = $pdo->prepare(
        "SELECT DISTINCT ks.id_siswa
         FROM kelas_siswa ks
         INNER JOIN siswa s ON s.id_siswa = ks.id_siswa
         WHERE ks.id_kelas = :id_kelas AND s.is_active = 1"
    );
    $stmt->execute([':id_kelas' => $idKelas]);
    $studentIds = $stmt->fetchAll(PDO::FETCH_COLUMN);

    if (empty($studentIds)) {
        return;
    }

    $ins = $pdo->prepare(
        "INSERT INTO notifikasi (role_penerima, id_penerima, judul, pesan, tipe, tautan)
         VALUES ('siswa', :uid, :judul, :pesan, :tipe, :tautan)"
    );
    foreach ($studentIds as $sid) {
        $ins->execute([
            ':uid'    => (int) $sid,
            ':judul'  => mb_substr(trim($judul), 0, 180),
            ':pesan'  => trim($pesan),
            ':tipe'   => mb_substr(trim($tipe), 0, 40),
            ':tautan' => $tautan,
        ]);
    }
}

function notifyAllAdmins(
    PDO $pdo,
    string $judul,
    string $pesan,
    string $tipe = 'info',
    ?string $tautan = null
): void {
    $stmt = $pdo->query("SELECT id_admin FROM admin WHERE is_active = 1");
    $adminIds = $stmt->fetchAll(PDO::FETCH_COLUMN);
    foreach ($adminIds as $aid) {
        createNotification($pdo, 'admin', (int) $aid, $judul, $pesan, $tipe, $tautan);
    }
}
