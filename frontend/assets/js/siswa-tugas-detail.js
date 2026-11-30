/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-tugas-detail.js
GUNA FILE   : Detail satu tugas (frontend/siswa/tugas-detail.html).
                GET  ../../backend/api/siswa/tugas/list.php
                GET  ../../backend/api/siswa/tugas/download_lampiran.php?id_tugas=
              Mengisi elemen Figma secara langsung & menyediakan tautan ke
              halaman pengumpulan tugas (tugas-submit.html).
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        tugasList: "../../backend/api/siswa/tugas/list.php",
        lampiran:  "../../backend/api/siswa/tugas/download_lampiran.php"
    };

    const MESSAGE_ID = "pageMessage";
    const params = new URLSearchParams(window.location.search);
    const idTugas = parseInt(params.get("id_tugas"), 10);
    const idKelasUrl = parseInt(params.get("id_kelas"), 10);

    function describePengumpulan(tugas) {
        if (!tugas.sudah_mengumpulkan) return "Belum mengumpulkan.";
        const data = tugas.pengumpulan || {};
        const isi = [];
        if (data.teks) isi.push("jawaban teks");
        if (data.file) isi.push("lampiran file");

        let info = "Sudah dikumpulkan" +
            (data.waktu_pengumpulan ? " (" + SiswaCommon.formatWaktuPendek(data.waktu_pengumpulan) + ")" : "") +
            (isi.length > 0 ? " - " + isi.join(" & ") : "") + ".";
        if (data.teks) {
            info += " Ringkasan jawaban: \"" + data.teks.slice(0, 120) + (data.teks.length > 120 ? "..." : "") + "\"";
        }
        return info;
    }

    function render(tugas) {
        const backUrl = "tugas.html" + (tugas.id_kelas ? ("?id_kelas=" + encodeURIComponent(tugas.id_kelas)) : "");
        const backBreadcrumb = document.getElementById("backToKelasLink");
        const backBtn = document.getElementById("btnKembaliDaftarTugas");
        if (backBreadcrumb) backBreadcrumb.href = backUrl;
        if (backBtn) backBtn.href = backUrl;

        const dJudul = document.getElementById("dJudul");
        const dKelas = document.getElementById("dKelas");
        const dDibuat = document.getElementById("dDibuat");
        const dMulai = document.getElementById("dMulai");
        const dDeadline = document.getElementById("dDeadline");
        const dStatus = document.getElementById("dStatus");
        const dDeskripsi = document.getElementById("dDeskripsi");
        const dPengumpulan = document.getElementById("dPengumpulan");

        const dlMs = tugas.deadline ? new Date(String(tugas.deadline).replace(" ", "T")).getTime() : 0;
        const pastDeadline = dlMs > 0 && dlMs < Date.now();
        const isOpen = tugas.status_tugas === "terbuka" && !pastDeadline;

        if (dJudul) dJudul.textContent = tugas.judul;
        if (dKelas) dKelas.textContent = tugas.nama_kelas || "-";
        if (dDibuat) dDibuat.textContent = SiswaCommon.formatWaktuPendek(tugas.waktu_dibuat);
        if (dMulai) dMulai.textContent = SiswaCommon.formatWaktuPendek(tugas.waktu_mulai);
        if (dDeadline) dDeadline.textContent = SiswaCommon.formatWaktuPendek(tugas.deadline);
        if (dDeskripsi) dDeskripsi.textContent = tugas.deskripsi || "Tidak ada catatan instruksi tambahan.";
        if (dPengumpulan) dPengumpulan.textContent = describePengumpulan(tugas);

        if (dStatus) {
            if (isOpen) {
                dStatus.textContent = "Masih Dibuka";
                dStatus.className = "text-success fw-bold";
            } else {
                dStatus.textContent = pastDeadline ? "Melewati Deadline" : "Ditutup";
                dStatus.className = "text-danger fw-bold";
            }
        }

        document.title = tugas.judul + " - Siswa LMS";

        // Lampiran file soal dari pengajar
        const lampiranEl = document.getElementById("dLampiran");
        if (lampiranEl) {
            lampiranEl.textContent = "";
            if (tugas.file) {
                const fileName = String(tugas.file).split("/").pop();
                const card = document.createElement("div");
                card.className = "lms-file-soal-card";

                const left = document.createElement("div");
                left.className = "lms-file-soal-left";
                left.innerHTML =
                    '<img src="../assets/images/figma/icon-pdf.png" alt="Lampiran" width="28" height="28" class="object-fit-contain">' +
                    '<span class="fw-medium small text-dark">' + SiswaCommon.escapeHtml(fileName) + "</span>";

                const btnUnduh = document.createElement("button");
                btnUnduh.type = "button";
                btnUnduh.className = "btn btn-sm btn-outline-primary fw-semibold";
                btnUnduh.style.borderRadius = "6px";
                btnUnduh.textContent = "Unduh Soal";
                btnUnduh.addEventListener("click", async function () {
                    SiswaCommon.hideMessage(MESSAGE_ID);
                    btnUnduh.disabled = true;
                    btnUnduh.textContent = "Mengunduh...";
                    try {
                        await KelasDownload.saveFromUrl(
                            API.lampiran + "?id_tugas=" + encodeURIComponent(tugas.id_tugas),
                            tugas.judul
                        );
                    } catch (err) {
                        SiswaCommon.showMessage(MESSAGE_ID, err.message || "Gagal mengunduh soal.", "error");
                    } finally {
                        btnUnduh.disabled = false;
                        btnUnduh.textContent = "Unduh Soal";
                    }
                });

                card.appendChild(left);
                card.appendChild(btnUnduh);
                lampiranEl.appendChild(card);
            } else {
                lampiranEl.innerHTML = '<span class="text-muted small">Tidak ada berkas lampiran soal.</span>';
            }
        }

        const btnSubmitLink = document.getElementById("btnLanjutSubmitTugas");
        if (btnSubmitLink) {
            const submitHref = "tugas-submit.html?id_tugas=" + encodeURIComponent(tugas.id_tugas) +
                "&id_kelas=" + encodeURIComponent(tugas.id_kelas);
            btnSubmitLink.href = submitHref;

            if (!isOpen) {
                btnSubmitLink.classList.add("disabled");
                btnSubmitLink.setAttribute("aria-disabled", "true");
                btnSubmitLink.textContent = "Pengumpulan Ditutup";
            } else if (tugas.sudah_mengumpulkan) {
                btnSubmitLink.textContent = "Perbarui Jawaban Tugas →";
            } else {
                btnSubmitLink.textContent = "Kumpulkan Tugas →";
            }
        }
    }

    async function start() {
        if (!idTugas || idTugas < 1) {
            SiswaCommon.showMessage(MESSAGE_ID, "Tugas tidak valid. Buka dari daftar tugas.", "error");
            return;
        }

        try {
            const url = API.tugasList + (idKelasUrl > 0 ? "?id_kelas=" + encodeURIComponent(idKelasUrl) : "");
            const result = await apiRequest(url, { method: "GET" });
            const tugas = (result.data || []).find(function (item) {
                return Number(item.id_tugas) === idTugas;
            });

            if (!tugas) {
                SiswaCommon.showMessage(MESSAGE_ID, "Tugas tidak ditemukan atau Anda tidak memiliki akses.", "error");
                return;
            }
            render(tugas);
        } catch (error) {
            SiswaCommon.showMessage(MESSAGE_ID, error.message || "Gagal memuat detail tugas.", "error");
        }
    }

    start();
})();
