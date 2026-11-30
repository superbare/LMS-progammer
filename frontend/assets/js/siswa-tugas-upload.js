/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-tugas-upload.js
GUNA FILE   : Pengumpulan tugas siswa (frontend/siswa/tugas-submit.html).
              Endpoint:
                GET  ../../backend/api/siswa/tugas/list.php
                POST ../../backend/api/pengumpulan_tugas/upload.php (multipart)
                POST ../../backend/api/pengumpulan_tugas/delete.php (hapus file)
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        tugasList:  "../../backend/api/siswa/tugas/list.php",
        upload:     "../../backend/api/pengumpulan_tugas/upload.php",
        deleteFile: "../../backend/api/pengumpulan_tugas/delete.php"
    };

    const form = document.getElementById("pengumpulanForm") || document.getElementById("uploadTugasForm");
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const idTugasUrl = parseInt(params.get("id_tugas"), 10);
    const idKelasUrl = parseInt(params.get("id_kelas"), 10);

    const hiddenIdInput = document.getElementById("uploadIdTugas");
    const submitBtn = document.getElementById("btnSubmitTugas") || document.getElementById("uploadTugasButton");
    const fileInput = document.getElementById("realFileInput") || document.getElementById("uploadFile");
    const teksInput = document.getElementById("inputJawabanTeks") || document.getElementById("uploadTeks");
    const catatanInput = document.getElementById("inputCatatan");
    const hapusFileBtn = document.getElementById("btnHapusFilePengumpulan");

    if (hiddenIdInput && idTugasUrl > 0) {
        hiddenIdInput.value = String(idTugasUrl);
    }

    async function loadTaskHeader() {
        if (!idTugasUrl || idTugasUrl < 1) {
            SiswaCommon.showMessage("uploadMessage", "ID tugas tidak valid di URL. Buka ulang dari halaman tugas.", "error");
            if (submitBtn) submitBtn.disabled = true;
            return;
        }

        const backHref = "tugas-detail.html?id_tugas=" + encodeURIComponent(idTugasUrl) +
            (idKelasUrl > 0 ? ("&id_kelas=" + encodeURIComponent(idKelasUrl)) : "");
        const backBreadcrumb = document.getElementById("backDetailBreadcrumb");
        const btnBatal = document.getElementById("btnBatalSubmit");
        if (backBreadcrumb) backBreadcrumb.href = backHref;
        if (btnBatal) btnBatal.href = backHref;

        try {
            const url = API.tugasList + (idKelasUrl > 0 ? "?id_kelas=" + encodeURIComponent(idKelasUrl) : "");
            const res = await apiRequest(url, { method: "GET" });
            const tugas = (res.data || []).find(function (t) { return Number(t.id_tugas) === idTugasUrl; });

            if (!tugas) {
                SiswaCommon.showMessage("uploadMessage", "Tugas tidak ditemukan atau Anda tidak memiliki akses.", "error");
                if (submitBtn) submitBtn.disabled = true;
                return;
            }

            const titleEl = document.getElementById("submitTaskTitle");
            const metaEl = document.getElementById("submitTaskMeta");
            if (titleEl) titleEl.textContent = "Kumpulkan: " + tugas.judul;
            if (metaEl) {
                metaEl.textContent = (tugas.nama_kelas || "-") + " • Batas pengumpulan: " + SiswaCommon.formatWaktuPendek(tugas.deadline);
            }

            if (tugas.sudah_mengumpulkan && tugas.pengumpulan) {
                const box = document.getElementById("existingSubmissionBox");
                const txt = document.getElementById("existingSubmissionText");
                const p = tugas.pengumpulan;

                if (box && txt) {
                    const parts = [];
                    if (p.file) parts.push("File (" + String(p.file).split("/").pop() + ")");
                    if (p.teks) parts.push("Jawaban teks tersimpan");
                    txt.textContent = "Pengumpulan sebelumnya (" + SiswaCommon.formatWaktuPendek(p.waktu_pengumpulan) + "): " + (parts.join(" & ") || "-");
                    box.classList.remove("d-none");
                }

                if (teksInput && p.teks && !teksInput.value) {
                    teksInput.value = p.teks;
                }

                if (hapusFileBtn) {
                    hapusFileBtn.classList.toggle("d-none", !p.file);
                }
            } else {
                const box = document.getElementById("existingSubmissionBox");
                if (box) box.classList.add("d-none");
            }
        } catch (err) {
            SiswaCommon.showMessage("uploadMessage", err.message || "Gagal memuat detail tugas.", "error");
        }
    }

    if (hapusFileBtn) {
        hapusFileBtn.addEventListener("click", async function () {
            if (!window.confirm("Hapus file pengumpulan tugas ini?")) return;
            SiswaCommon.hideMessage("uploadMessage");
            hapusFileBtn.disabled = true;
            try {
                const res = await apiRequest(API.deleteFile, {
                    method: "POST",
                    body: { id_tugas: idTugasUrl }
                });
                SiswaCommon.showMessage("uploadMessage", res.message || "File pengumpulan dihapus.", "success");
                loadTaskHeader();
            } catch (err) {
                SiswaCommon.showMessage("uploadMessage", err.message || "Gagal menghapus file.", "error");
            } finally {
                hapusFileBtn.disabled = false;
            }
        });
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        SiswaCommon.hideMessage("uploadMessage");

        const idTugas = hiddenIdInput ? parseInt(hiddenIdInput.value, 10) : idTugasUrl;
        if (!idTugas || idTugas < 1) {
            SiswaCommon.showMessage("uploadMessage", "ID tugas wajib valid.", "error");
            return;
        }

        const panelTulis = document.getElementById("panelTulisJawaban");
        const isTulisMode = panelTulis && !panelTulis.classList.contains("d-none");

        let teks = "";
        if (isTulisMode && teksInput) {
            teks = teksInput.value.trim();
        } else {
            const cat = catatanInput ? catatanInput.value.trim() : "";
            const jaw = teksInput ? teksInput.value.trim() : "";
            teks = cat || jaw;
        }

        const hasFile = fileInput && fileInput.files && fileInput.files.length > 0;
        if (!teks && !hasFile) {
            SiswaCommon.showMessage(
                "uploadMessage",
                "Pilih file untuk diunggah atau tuliskan jawaban teks terlebih dahulu.",
                "error"
            );
            return;
        }

        const formData = new FormData();
        formData.append("id_tugas", idTugas);
        if (teks) formData.append("teks", teks);
        if (hasFile) formData.append("file", fileInput.files[0]);

        const idleText = submitBtn ? submitBtn.textContent : "Kumpulkan Tugas";
        SiswaCommon.setButtonLoading(submitBtn, true, idleText);

        try {
            const response = await fetch(API.upload, {
                method: "POST",
                credentials: "include",
                body: formData
            });

            let data;
            try {
                data = await response.json();
            } catch (e) {
                throw new Error("Respons server tidak valid.");
            }

            if (!response.ok || !data.success) {
                throw new Error((data && data.message) || "Gagal mengumpulkan tugas.");
            }

            SiswaCommon.showMessage("uploadMessage", data.message || "Tugas berhasil dikumpulkan.", "success");
            const fileDisp = document.getElementById("selectedFileName");
            if (fileDisp) fileDisp.style.display = "none";
            if (fileInput) fileInput.value = "";
            loadTaskHeader();
        } catch (error) {
            SiswaCommon.showMessage("uploadMessage", error.message || "Gagal mengumpulkan tugas.", "error");
        } finally {
            SiswaCommon.setButtonLoading(submitBtn, false, idleText);
        }
    });

    loadTaskHeader();
})();
