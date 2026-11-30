/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-kuis-detail.js
GUNA FILE   : Detail satu kuis (frontend/siswa/kuis-detail.html).
                GET ../../backend/api/kuis/tersedia.php
              Mengisi seluruh info kuis nyata & tombol Mulai / Lanjutkan ke
              kuis-kerjakan.html.
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API_TERSEDIA = "../../backend/api/kuis/tersedia.php";
    const MESSAGE_ID = "pageMessage";

    const KETERSEDIAAN_LABEL = {
        dibuka: "Dibuka",
        belum_dimulai: "Belum dimulai",
        berakhir: "Berakhir",
        ditutup: "Ditutup"
    };

    const PENGERJAAN_LABEL = {
        belum_dikerjakan: "Belum dikerjakan",
        sedang_dikerjakan: "Sedang dikerjakan",
        menunggu_penilaian: "Menunggu penilaian",
        selesai: "Selesai"
    };

    const params = new URLSearchParams(window.location.search);
    const idKuis = parseInt(params.get("id_kuis"), 10);

    function buildKerjakanUrl(kuis) {
        return "kuis-kerjakan.html?id_kuis=" + encodeURIComponent(kuis.id_kuis) +
            "&id_kelas=" + encodeURIComponent(kuis.id_kelas);
    }

    function renderAksi(kuis) {
        const aksiEl = document.getElementById("dAksi");
        if (!aksiEl) return;
        aksiEl.textContent = "";

        if (kuis.status_pengerjaan === "sedang_dikerjakan") {
            const link = document.createElement("a");
            link.href = buildKerjakanUrl(kuis);
            link.className = "btn btn-warning fw-bold px-4 py-2";
            link.style.borderRadius = "8px";
            link.textContent = "Lanjutkan Kuis →";
            aksiEl.appendChild(link);
            return;
        }

        if (kuis.status_pengerjaan === "belum_dikerjakan" && kuis.ketersediaan === "dibuka") {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "btn btn-primary fw-bold px-4 py-2";
            button.style.borderRadius = "8px";
            button.textContent = "Mulai Kerjakan Kuis →";
            button.addEventListener("click", function () {
                if (window.confirm("Kuis hanya bisa dikerjakan satu kali dan timer langsung berjalan.\nMulai sekarang?")) {
                    window.location.href = buildKerjakanUrl(kuis);
                }
            });
            aksiEl.appendChild(button);
            return;
        }

        if (kuis.status_pengerjaan === "belum_dikerjakan") {
            const alasan = {
                belum_dimulai: "Kuis belum dibuka sesuai jadwal.",
                berakhir: "Waktu kuis sudah berakhir.",
                ditutup: "Kuis telah ditutup oleh pengajar."
            };
            const span = document.createElement("span");
            span.className = "badge bg-light text-secondary border px-3 py-2";
            span.textContent = alasan[kuis.ketersediaan] || "-";
            aksiEl.appendChild(span);
            return;
        }

        const doneBadge = document.createElement("span");
        doneBadge.className = "badge bg-success-subtle text-success border border-success-subtle px-3 py-2 fw-semibold";
        doneBadge.textContent = kuis.status_pengerjaan === "selesai" ? "Sudah Selesai Dikerjakan" : "Menunggu Penilaian";
        aksiEl.appendChild(doneBadge);
    }

    function render(kuis) {
        const backLink = document.getElementById("backToKelasLink");
        if (backLink) backLink.href = "kuis.html";

        const setText = function (id, value) {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        setText("dJudul", kuis.judul);
        setText("dKelas", kuis.nama_kelas || "-");
        setText("dDeskripsi", kuis.deskripsi || "Kerjakan soal pilihan ganda / isian dengan teliti sebelum batas waktu berakhir.");
        setText("dDibuat", SiswaCommon.formatWaktuPendek(kuis.waktu_dibuat));
        setText("dMulai", kuis.waktu_mulai ? SiswaCommon.formatWaktuPendek(kuis.waktu_mulai) : "Segera");
        setText("dSelesai", kuis.waktu_selesai ? SiswaCommon.formatWaktuPendek(kuis.waktu_selesai) : "Tidak dibatasi");
        setText("dSoal", Number(kuis.jumlah_soal || 0) + " Soal");
        setText("dDurasi", Number(kuis.durasi_menit || 0) + " Menit");
        setText("dKetersediaan", KETERSEDIAAN_LABEL[kuis.ketersediaan] || kuis.ketersediaan || "-");
        setText("dStatus", PENGERJAAN_LABEL[kuis.status_pengerjaan] || kuis.status_pengerjaan || "-");

        let nilaiStr = "-";
        if (kuis.status_pengerjaan === "selesai" && kuis.nilai_total !== null) {
            const tp = Number(kuis.total_poin || 0);
            const scaled = tp > 0 ? Math.round((Number(kuis.nilai_total) / tp) * 100) : Number(kuis.nilai_total);
            nilaiStr = scaled + " / 100";
        } else if (kuis.status_pengerjaan === "menunggu_penilaian") {
            nilaiStr = "Menunggu Nilai";
        }
        setText("dNilai", nilaiStr);

        document.title = kuis.judul + " - Siswa LMS";
        renderAksi(kuis);
    }

    async function start() {
        if (!idKuis || idKuis < 1) {
            SiswaCommon.showMessage(MESSAGE_ID, "Kuis tidak valid. Buka dari daftar kuis.", "error");
            return;
        }

        try {
            const result = await apiRequest(API_TERSEDIA, { method: "GET" });
            const kuis = (result.data || []).find(function (item) {
                return Number(item.id_kuis) === idKuis;
            });

            if (!kuis) {
                SiswaCommon.showMessage(MESSAGE_ID, "Kuis tidak ditemukan atau Anda tidak memiliki akses.", "error");
                return;
            }
            render(kuis);
        } catch (error) {
            SiswaCommon.showMessage(MESSAGE_ID, error.message || "Gagal memuat detail kuis.", "error");
        }
    }

    start();
})();
