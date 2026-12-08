/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-materi.js
GUNA FILE   : Fitur materi pengajar — daftar materi + unggah dinamis sesuai tipe:
              - file : tampilkan kotak unggah berkas (dropzone)
              - link : tampilkan input URL tautan/video
              - teks : tampilkan kotak textarea untuk menulis isi teks materi
================================================================================
*/

(function () {
    "use strict";

    if (!PengajarCommon.initPage()) return;

    const API = {
        materiList:   "../../backend/api/pengajar/materi/list.php",
        materiCreate: "../../backend/api/materi/create.php"
    };

    const form = document.getElementById("createMateriForm");
    const filterSelect = document.getElementById("filterKelasMateri");
    const tbody = document.getElementById("materiTableBody");

    const tipeSelect = document.getElementById("materiTipe");
    const fileWrapper = document.getElementById("fileFieldWrapper");
    const linkWrapper = document.getElementById("linkFieldWrapper");
    const teksWrapper = document.getElementById("teksFieldWrapper");
    const teksLabel = document.getElementById("materiTeksLabel");
    const teksHint = document.getElementById("materiTeksHint");
    const teksInput = document.getElementById("materiTeks");
    const fileInput = document.getElementById("materiFile");
    const linkInput = document.getElementById("materiLink");
    const dropzoneFileName = document.getElementById("dropzoneFileName");

    if (!form && !filterSelect && !tbody) return;

    function syncMateriTypeFields() {
        if (!tipeSelect) return;
        const tipe = tipeSelect.value;

        if (tipe === "teks") {
            if (fileWrapper) fileWrapper.classList.add("d-none");
            if (linkWrapper) linkWrapper.classList.add("d-none");
            if (teksWrapper) teksWrapper.classList.remove("d-none");
            if (teksLabel) teksLabel.innerHTML = 'Isi Teks Materi / Catatan Ringkas <span class="text-danger">*</span>';
            if (teksInput) {
                teksInput.rows = 8;
                teksInput.placeholder = "Tuliskan materi pembelajaran atau catatan ringkas secara lengkap di kotak ini...";
            }
            if (teksHint) {
                teksHint.textContent = "Teks catatan ini akan ditampilkan langsung sebagai bacaan materi bagi siswa.";
            }
            if (fileInput) fileInput.value = "";
            if (linkInput) linkInput.value = "";
            if (dropzoneFileName) dropzoneFileName.textContent = "Pilih atau seret file ke area ini";
        } else if (tipe === "link") {
            if (fileWrapper) fileWrapper.classList.add("d-none");
            if (linkWrapper) linkWrapper.classList.remove("d-none");
            if (teksWrapper) teksWrapper.classList.remove("d-none");
            if (teksLabel) teksLabel.textContent = "Ringkasan / Deskripsi Pengantar (Opsional)";
            if (teksInput) {
                teksInput.rows = 3;
                teksInput.placeholder = "Catatan pengantar opsional untuk tautan atau video ini...";
            }
            if (teksHint) {
                teksHint.textContent = "Tautan YouTube akan diputar langsung pada pemutar video di halaman siswa.";
            }
            if (fileInput) fileInput.value = "";
            if (dropzoneFileName) dropzoneFileName.textContent = "Pilih atau seret file ke area ini";
        } else {
            if (fileWrapper) fileWrapper.classList.remove("d-none");
            if (linkWrapper) linkWrapper.classList.add("d-none");
            if (teksWrapper) teksWrapper.classList.remove("d-none");
            if (teksLabel) teksLabel.textContent = "Ringkasan / Deskripsi Pengantar (Opsional)";
            if (teksInput) {
                teksInput.rows = 3;
                teksInput.placeholder = "Tuliskan ringkasan singkat isi dokumen (opsional)...";
            }
            if (teksHint) {
                teksHint.textContent = "Membantu siswa memahami pokok bahasan sebelum mengunduh berkas.";
            }
            if (linkInput) linkInput.value = "";
        }
    }

    if (tipeSelect) {
        tipeSelect.addEventListener("change", syncMateriTypeFields);
        syncMateriTypeFields();
    }

    if (fileInput && dropzoneFileName) {
        fileInput.addEventListener("change", function () {
            if (fileInput.files && fileInput.files.length > 0) {
                dropzoneFileName.textContent = "Berkas dipilih: " + fileInput.files[0].name;
            } else {
                dropzoneFileName.textContent = "Pilih atau seret file ke area ini";
            }
        });
    }

    async function loadMateriList(idKelas) {
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">Memuat data materi...</td></tr>';

        let url = API.materiList;
        if (idKelas) url += "?id_kelas=" + encodeURIComponent(idKelas);

        try {
            const result = await apiRequest(url, { method: "GET" });
            const rows = result.data || [];
            if (rows.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">Belum ada materi pada filter kelas ini.</td></tr>';
                return;
            }
            tbody.innerHTML = rows.map(function (item, index) {
                const tipeLabel = (item.tipe || "file").toUpperCase();
                const detailHref = "materi-detail.html?id_materi=" + encodeURIComponent(item.id_materi) +
                    "&id_kelas=" + encodeURIComponent(item.id_kelas);
                return (
                    "<tr>" +
                    "<td>" + (index + 1) + "</td>" +
                    '<td class="fw-semibold">' + PengajarCommon.escapeHtml(item.judul) + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(item.nama_kelas) + "</td>" +
                    '<td><span class="badge bg-primary-subtle text-primary border border-primary-subtle me-2">' +
                        PengajarCommon.escapeHtml(tipeLabel) + "</span>" +
                        '<small class="text-muted">' + PengajarCommon.escapeHtml(item.waktu_upload || "-") + "</small></td>" +
                    '<td class="text-center"><a class="btn btn-sm btn-outline-primary fw-semibold" href="' + detailHref + '">Lihat</a></td>' +
                    "</tr>"
                );
            }).join("");
        } catch (error) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-danger">Gagal memuat: ' +
                PengajarCommon.escapeHtml(error.message) + "</td></tr>";
        }
    }

    async function init() {
        const kelasList = await PengajarCommon.ensureKelasLoaded();
        const params = new URLSearchParams(window.location.search);
        const idKelasUrl = params.get("id_kelas");

        PengajarCommon.fillSelect(
            "materiKelas",
            kelasList,
            "id_kelas",
            function (i) { return i.nama_kelas; },
            idKelasUrl
        );

        if (filterSelect) {
            let html = '<option value="">Semua Kelas (' + kelasList.length + ')</option>';
            kelasList.forEach(function (item) {
                const selected = String(item.id_kelas) === String(idKelasUrl) ? " selected" : "";
                html += '<option value="' + PengajarCommon.escapeHtml(item.id_kelas) + '"' + selected + ">" +
                    PengajarCommon.escapeHtml(item.nama_kelas) + "</option>";
            });
            filterSelect.innerHTML = html;
            filterSelect.addEventListener("change", function () {
                loadMateriList(filterSelect.value || null);
            });
        }

        loadMateriList(idKelasUrl || null);
    }

    if (form) {
        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            PengajarCommon.hideMessage("materiMessage");

            const idKelas = document.getElementById("materiKelas").value;
            const judul = document.getElementById("materiJudul").value.trim();
            const tipe = tipeSelect ? tipeSelect.value : "file";
            const link = linkInput ? linkInput.value.trim() : "";
            const deskripsi = teksInput ? teksInput.value.trim() : "";
            const hasFile = Boolean(fileInput && fileInput.files && fileInput.files.length > 0);
            const btn = document.getElementById("createMateriButton");

            if (!idKelas) {
                PengajarCommon.showMessage("materiMessage", "Silakan pilih kelas terlebih dahulu.", "error");
                return;
            }
            if (!judul) {
                PengajarCommon.showMessage("materiMessage", "Judul materi wajib diisi.", "error");
                return;
            }
            if (tipe === "teks" && !deskripsi) {
                PengajarCommon.showMessage("materiMessage", "Silakan tuliskan isi teks atau catatan ringkas materi pada kotak teks.", "error");
                return;
            }
            if (tipe === "link" && !link) {
                PengajarCommon.showMessage("materiMessage", "Silakan masukkan Link URL atau tautan video pembelajaran.", "error");
                return;
            }
            if (tipe === "file" && !hasFile) {
                PengajarCommon.showMessage("materiMessage", "Silakan pilih berkas dokumen materi yang akan diunggah.", "error");
                return;
            }

            const formData = new FormData();
            formData.append("id_kelas", idKelas);
            formData.append("judul", judul);
            formData.append("tipe", tipe);
            if (deskripsi) formData.append("deskripsi", deskripsi);
            if (tipe === "link" && link) formData.append("link", link);
            if (tipe === "file" && hasFile) formData.append("file", fileInput.files[0]);

            PengajarCommon.setButtonLoading(btn, true, "Simpan Materi");
            try {
                const createUrl = (typeof API_BASE_URL === "string" && API_BASE_URL !== "")
                    ? (API_BASE_URL + "/backend/api/materi/create.php")
                    : API.materiCreate;

                const response = await fetch(createUrl, {
                    method: "POST",
                    credentials: "include",
                    body: formData
                });
                const data = await response.json();
                if (!response.ok || !data.success) {
                    throw new Error((data && data.message) || "Gagal menyimpan materi.");
                }
                PengajarCommon.showMessage("materiMessage", data.message || "Materi berhasil ditambahkan.", "success");
                form.reset();
                if (dropzoneFileName) dropzoneFileName.textContent = "Pilih atau seret file ke area ini";
                syncMateriTypeFields();
                PengajarCommon.fillSelect(
                    "materiKelas",
                    PengajarCommon.getCachedKelas(),
                    "id_kelas",
                    function (i) { return i.nama_kelas; },
                    idKelas
                );
                loadMateriList(filterSelect ? filterSelect.value || null : null);
            } catch (error) {
                PengajarCommon.showMessage("materiMessage", error.message || "Gagal menyimpan materi.", "error");
            } finally {
                PengajarCommon.setButtonLoading(btn, false, "Simpan Materi");
            }
        });
    }

    init();
})();
