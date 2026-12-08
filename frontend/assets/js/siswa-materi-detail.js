/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-materi-detail.js
GUNA FILE   : Detail satu materi (frontend/siswa/materi-detail.html).
                GET  ../../backend/api/siswa/materi/list.php
                GET  ../../backend/api/siswa/materi/download.php?id_materi=
                POST ../../backend/api/siswa/materi/selesai.php
              Menampilkan embed YouTube nyata, tautan referensi web, unduhan file
              PDF, tombol Tandai Sudah Dipelajari, serta navigasi Sebelumnya/Selanjutnya.
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API_LIST = "../../backend/api/siswa/materi/list.php";
    const API_DOWNLOAD = "../../backend/api/siswa/materi/download.php";
    const API_SELESAI = "../../backend/api/siswa/materi/selesai.php";
    const MESSAGE_ID = "pageMessage";

    const params = new URLSearchParams(window.location.search);
    const idMateri = parseInt(params.get("id_materi"), 10);
    const idKelasUrl = parseInt(params.get("id_kelas"), 10);

    function extractYoutubeId(url) {
        if (!url || typeof url !== "string") return null;
        const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube(?:-nocookie)?\.com\/embed\/)([A-Za-z0-9_-]{11})/);
        return m ? m[1] : null;
    }

    function updateDoneButton(btn, isDone) {
        if (!btn) return;
        if (isDone) {
            btn.classList.remove("btn-outline-success");
            btn.classList.add("btn-success");
            btn.textContent = "✓ Sudah Dipelajari";
        } else {
            btn.classList.remove("btn-success");
            btn.classList.add("btn-outline-success");
            btn.textContent = "✓ Tandai Sudah Dipelajari";
        }
    }

    function setupPrevNext(sameClassRows, currentMateri) {
        const btnPrev = document.getElementById("btnPrevMateri");
        const btnNext = document.getElementById("btnNextMateri");
        if (!btnPrev || !btnNext) return;

        const idx = sameClassRows.findIndex(function (m) {
            return Number(m.id_materi) === Number(currentMateri.id_materi);
        });

        if (idx > 0) {
            const prev = sameClassRows[idx - 1];
            btnPrev.href = "materi-detail.html?id_materi=" + encodeURIComponent(prev.id_materi) + "&id_kelas=" + encodeURIComponent(prev.id_kelas);
            btnPrev.classList.remove("disabled");
            btnPrev.setAttribute("aria-disabled", "false");
        } else {
            btnPrev.href = "#";
            btnPrev.classList.add("disabled");
            btnPrev.setAttribute("aria-disabled", "true");
        }

        if (idx !== -1 && idx < sameClassRows.length - 1) {
            const next = sameClassRows[idx + 1];
            btnNext.href = "materi-detail.html?id_materi=" + encodeURIComponent(next.id_materi) + "&id_kelas=" + encodeURIComponent(next.id_kelas);
            btnNext.classList.remove("disabled");
            btnNext.setAttribute("aria-disabled", "false");
        } else {
            btnNext.href = "#";
            btnNext.classList.add("disabled");
            btnNext.setAttribute("aria-disabled", "true");
        }
    }

    function render(materi, sameClassRows) {
        const backUrl = "materi.html?id_kelas=" + encodeURIComponent(materi.id_kelas);
        const backBreadcrumb = document.getElementById("backToKelasLink");
        const backBtn = document.getElementById("btnKembaliMateri");
        if (backBreadcrumb) backBreadcrumb.href = backUrl;
        if (backBtn) backBtn.href = backUrl;

        const dJudul = document.getElementById("dJudul");
        const dKelas = document.getElementById("dKelas");
        const dTipe = document.getElementById("dTipe");
        const dPertemuan = document.getElementById("dPertemuan");
        const dWaktu = document.getElementById("dWaktu");
        const dDeskripsi = document.getElementById("dDeskripsi");

        if (dJudul) dJudul.textContent = materi.judul;
        if (dKelas) dKelas.textContent = materi.nama_kelas || "-";
        if (dTipe) dTipe.textContent = materi.tipe ? (materi.tipe.charAt(0).toUpperCase() + materi.tipe.slice(1)) : "-";
        if (dPertemuan) dPertemuan.textContent = materi.pertemuan ? ("Pertemuan " + materi.pertemuan) : "Materi Kelas";
        if (dWaktu) dWaktu.textContent = SiswaCommon.formatWaktuPendek(materi.waktu_upload);
        if (dDeskripsi) {
            dDeskripsi.style.whiteSpace = "pre-line";
            dDeskripsi.textContent = materi.deskripsi || "Pelajari materi di atas sesuai arahan pengajar.";
        }
        document.title = materi.judul + " - Siswa LMS";

        // YouTube Embed Video Player
        const videoWrapper = document.getElementById("videoWrapper");
        const videoCover = document.getElementById("videoCover");
        const videoCoverTitle = document.getElementById("videoCoverTitle");
        const videoIframe = document.getElementById("videoIframe");
        const ytId = extractYoutubeId(materi.link);

        if (videoWrapper && videoIframe && ytId) {
            videoWrapper.hidden = false;
            if (videoCoverTitle) videoCoverTitle.textContent = materi.judul.toUpperCase();
            if (videoCover) {
                videoCover.classList.remove("d-none");
                videoCover.addEventListener("click", function () {
                    videoIframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(ytId) + "?autoplay=1&rel=0";
                    videoCover.classList.add("d-none");
                    videoIframe.hidden = false;
                    videoIframe.classList.remove("d-none");
                }, { once: true });
            }
        } else if (videoWrapper) {
            videoWrapper.hidden = true;
        }

        // Referensi Eksternal & File Lampiran
        const resourceBox = document.getElementById("resourceBox");
        const aksiEl = document.getElementById("dAksi");
        let hasResource = false;

        if (aksiEl) {
            aksiEl.textContent = "";

            if (materi.file) {
                hasResource = true;
                const button = document.createElement("button");
                button.type = "button";
                button.className = "btn btn-sm btn-primary fw-semibold px-3";
                button.style.borderRadius = "8px";
                button.textContent = "Unduh Dokumen Materi";
                button.addEventListener("click", async function () {
                    SiswaCommon.hideMessage(MESSAGE_ID);
                    button.disabled = true;
                    button.textContent = "Mengunduh...";
                    try {
                        await KelasDownload.saveFromUrl(
                            API_DOWNLOAD + "?id_materi=" + encodeURIComponent(materi.id_materi),
                            materi.judul
                        );
                    } catch (error) {
                        SiswaCommon.showMessage(MESSAGE_ID, error.message || "Gagal mengunduh materi.", "error");
                    } finally {
                        button.disabled = false;
                        button.textContent = "Unduh Dokumen Materi";
                    }
                });
                aksiEl.appendChild(button);
            }

            if (materi.link && /^https?:\/\//i.test(materi.link)) {
                hasResource = true;
                const anchor = document.createElement("a");
                anchor.href = materi.link;
                anchor.target = "_blank";
                anchor.rel = "noopener noreferrer";
                anchor.className = "btn btn-sm btn-outline-primary fw-semibold px-3";
                anchor.style.borderRadius = "8px";
                anchor.textContent = ytId ? "Tonton di YouTube" : "Buka Referensi Web";
                aksiEl.appendChild(anchor);
            }
        }

        if (resourceBox) {
            resourceBox.classList.toggle("d-none", !hasResource);
        }

        // Tombol Tandai Sudah Dipelajari
        let isDone = Boolean(materi.sudah_dipelajari);
        const btnSelesai = document.getElementById("btnTandaiSelesai");
        updateDoneButton(btnSelesai, isDone);

        if (btnSelesai) {
            btnSelesai.addEventListener("click", async function () {
                btnSelesai.disabled = true;
                const nextState = !isDone;
                try {
                    const res = await apiRequest(API_SELESAI, {
                        method: "POST",
                        body: { id_materi: materi.id_materi, selesai: nextState }
                    });
                    isDone = res.data ? Boolean(res.data.sudah_dipelajari) : nextState;
                    updateDoneButton(btnSelesai, isDone);
                    SiswaCommon.showMessage(MESSAGE_ID, res.message || "Progres belajar tersimpan.", "success");
                } catch (err) {
                    SiswaCommon.showMessage(MESSAGE_ID, err.message || "Gagal menyimpan status belajar.", "error");
                } finally {
                    btnSelesai.disabled = false;
                }
            });
        }

        setupPrevNext(sameClassRows, materi);
    }

    async function start() {
        if (!idMateri || idMateri < 1) {
            SiswaCommon.showMessage(MESSAGE_ID, "Materi tidak valid. Pilih materi dari menu Kelas Saya.", "error");
            return;
        }

        try {
            const url = API_LIST + (idKelasUrl > 0 ? "?id_kelas=" + encodeURIComponent(idKelasUrl) : "");
            const result = await apiRequest(url, { method: "GET" });
            const rows = result.data || [];
            const materi = rows.find(function (item) {
                return Number(item.id_materi) === idMateri;
            });

            if (!materi) {
                SiswaCommon.showMessage(MESSAGE_ID, "Materi tidak ditemukan atau Anda tidak memiliki akses.", "error");
                return;
            }

            const sameClassRows = rows.filter(function (item) {
                return Number(item.id_kelas) === Number(materi.id_kelas);
            });
            render(materi, sameClassRows);
        } catch (error) {
            SiswaCommon.showMessage(MESSAGE_ID, error.message || "Gagal memuat detail materi.", "error");
        }
    }

    start();
})();
