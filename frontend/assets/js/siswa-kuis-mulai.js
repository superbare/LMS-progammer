/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-kuis-mulai.js
GUNA FILE   : Memulai / melanjutkan kuis CBT (frontend/siswa/kuis-kerjakan.html).
              Endpoint:
                POST ../../backend/api/kuis/mulai.php
                GET  ../../backend/api/percobaan_kuis/soal.php?id_kuis=
              Menampilkan soal, timer hitung mundur, progress bar, dan grid nomor.
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        mulai: "../../backend/api/kuis/mulai.php",
        soal:  "../../backend/api/percobaan_kuis/soal.php"
    };

    const params = new URLSearchParams(window.location.search);
    const idKuis = parseInt(params.get("id_kuis"), 10);

    const container = document.getElementById("soalContainer");
    const judulEl = document.getElementById("kuisJudul");
    const timerEl = document.getElementById("kuisTimer");
    const idPercobaanInput = document.getElementById("idPercobaan");
    const numberGrid = document.getElementById("quizNumberGrid");
    const progressText = document.getElementById("progressText");
    const progressBar = document.getElementById("quizProgressBar");

    if (!idKuis || idKuis < 1) {
        SiswaCommon.showMessage("kuisMessage", "ID kuis tidak valid. Kembali ke daftar kuis.", "error");
        if (container) container.innerHTML = "";
        return;
    }

    let timerInterval = null;

    function startTimer(sisaDetik) {
        if (!timerEl) return;
        let sisa = parseInt(sisaDetik, 10);
        if (isNaN(sisa) || sisa < 0) sisa = 0;

        function tick() {
            const m = Math.floor(sisa / 60);
            const s = sisa % 60;
            timerEl.textContent = m + ":" + (s < 10 ? "0" : "") + s;
            if (sisa <= 0) {
                clearInterval(timerInterval);
                timerEl.textContent = "00:00 (Habis)";
                SiswaCommon.showMessage(
                    "kuisMessage",
                    "Waktu pengerjaan habis. Segera tekan Kumpulkan Jawaban.",
                    "error"
                );
                return;
            }
            sisa -= 1;
        }

        tick();
        timerInterval = setInterval(tick, 1000);
        window.__lmsKuisTimerInterval = timerInterval;
        window.__lmsKuisSubmitted = false;

        window.addEventListener("beforeunload", function (e) {
            if (!window.__lmsKuisSubmitted) {
                e.preventDefault();
                e.returnValue = "Kuis sedang berlangsung. Kumpulkan jawaban terlebih dahulu sebelum keluar halaman.";
            }
        });

        document.addEventListener("click", function (ev) {
            if (window.__lmsKuisSubmitted) return;
            const link = ev.target && ev.target.closest("a[href]");
            if (!link) return;
            const href = link.getAttribute("href") || "";
            if (!href || href.startsWith("#")) return;
            if (!window.confirm("Kuis sedang berlangsung! Kumpulkan jawaban terlebih dahulu sebelum berpindah halaman. Tetap keluar?")) {
                ev.preventDefault();
            }
        });
    }

    function updateProgressAndGrid() {
        if (!container) return;
        const fieldsets = container.querySelectorAll("fieldset[data-id-soal]");
        const total = fieldsets.length;
        let answered = 0;

        fieldsets.forEach(function (fs, idx) {
            const tipe = fs.getAttribute("data-tipe") || "";
            let isAnswered = false;
            if (tipe === "pilihan_ganda") {
                isAnswered = Boolean(fs.querySelector('input[type="radio"]:checked'));
            } else {
                const ta = fs.querySelector("textarea");
                isAnswered = Boolean(ta && ta.value.trim() !== "");
            }
            if (isAnswered) answered++;

            if (numberGrid) {
                const box = numberGrid.querySelector('[data-q-index="' + idx + '"]');
                if (box) {
                    box.classList.toggle("answered", isAnswered);
                }
            }
        });

        const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
        if (progressText) progressText.textContent = answered + " dari " + total + " soal terjawab";
        if (progressBar) {
            progressBar.style.width = pct + "%";
            progressBar.setAttribute("aria-valuenow", String(pct));
        }
    }

    function renderSoal(soalList) {
        if (!container) return;

        if (!soalList || soalList.length === 0) {
            container.innerHTML = "<p class='text-muted mb-0'>Tidak ada soal pada kuis ini.</p>";
            return;
        }

        container.innerHTML = soalList.map(function (soal, index) {
            const idSoal = soal.id_soal;
            const tipe = soal.tipe_soal || "";
            let body = "";

            if (tipe === "pilihan_ganda" && soal.pilihan) {
                const keys = ["A", "B", "C", "D"];
                body = keys.map(function (k) {
                    const teks = soal.pilihan[k] || soal["pilihan_" + k.toLowerCase()] || "";
                    if (!teks) return "";
                    const name = "soal_" + idSoal;
                    const inputId = name + "_" + k;
                    return (
                        '<label for="' + inputId + '" class="d-flex align-items-center gap-2 p-2 mb-2 rounded border bg-white" style="cursor: pointer;">' +
                        '<input type="radio" class="form-check-input m-0" name="' + name + '" id="' + inputId + '" value="' + k + '">' +
                        '<span class="fw-bold text-primary small">' + k + ".</span>" +
                        '<span class="small text-dark">' + SiswaCommon.escapeHtml(teks) + "</span>" +
                        "</label>"
                    );
                }).join("");
            } else {
                body =
                    '<textarea class="form-control" name="soal_' + idSoal + '" id="soal_' + idSoal +
                    '" rows="3" maxlength="5000" data-id-soal="' + idSoal +
                    '" placeholder="Tulis jawaban..."></textarea>';
            }

            return (
                '<fieldset id="soalBox_' + index + '" class="mb-4 pb-3 border-bottom" data-id-soal="' + idSoal + '" data-tipe="' +
                SiswaCommon.escapeHtml(tipe) + '">' +
                '<div class="d-flex justify-content-between align-items-center mb-2">' +
                '<span class="badge bg-primary-subtle text-primary fw-bold">Soal ' + (index + 1) + "</span>" +
                '<span class="text-muted small">' + SiswaCommon.escapeHtml(soal.poin) + " poin</span>" +
                "</div>" +
                '<p class="fw-semibold text-dark mb-3">' + SiswaCommon.escapeHtml(soal.soal) + "</p>" +
                body +
                "</fieldset>"
            );
        }).join("");

        if (numberGrid) {
            numberGrid.innerHTML = soalList.map(function (s, idx) {
                return '<button type="button" class="lms-number-box border-0" data-q-index="' + idx + '">' + (idx + 1) + "</button>";
            }).join("");

            numberGrid.querySelectorAll("button[data-q-index]").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    const target = document.getElementById("soalBox_" + btn.getAttribute("data-q-index"));
                    if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
                });
            });
        }

        container.addEventListener("change", updateProgressAndGrid);
        container.addEventListener("input", updateProgressAndGrid);
        updateProgressAndGrid();
    }

    function applyPayload(data) {
        if (judulEl && data.judul) {
            judulEl.textContent = data.judul;
        }
        if (idPercobaanInput && data.id_percobaan) {
            idPercobaanInput.value = data.id_percobaan;
        }
        renderSoal(data.soal || []);
        if (data.sisa_detik !== undefined) {
            startTimer(data.sisa_detik);
        }
    }

    async function init() {
        SiswaCommon.hideMessage("kuisMessage");

        try {
            const resume = await apiRequest(
                API.soal + "?id_kuis=" + encodeURIComponent(idKuis),
                { method: "GET" }
            );
            applyPayload(resume.data || resume);
            SiswaCommon.showMessage("kuisMessage", "Melanjutkan percobaan yang sedang berjalan.", "success");
            return;
        } catch (resumeError) {
            if (resumeError.status && resumeError.status !== 404) {
                SiswaCommon.showMessage("kuisMessage", resumeError.message || "Tidak dapat memuat soal.", "error");
                if (container) container.innerHTML = "";
                if (resumeError.status === 409 || resumeError.status === 403) {
                    return;
                }
            }
        }

        try {
            const result = await apiRequest(API.mulai, {
                method: "POST",
                body: { id_kuis: idKuis }
            });
            applyPayload(result.data || result);
            SiswaCommon.showMessage("kuisMessage", result.message || "Kuis dimulai. Selamat mengerjakan!", "success");
        } catch (error) {
            SiswaCommon.showMessage("kuisMessage", error.message || "Gagal memulai kuis.", "error");
            if (container) container.innerHTML = "";
        }
    }

    init();
})();
