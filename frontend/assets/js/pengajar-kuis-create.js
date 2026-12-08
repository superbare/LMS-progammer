/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-kuis-create.js
GUNA FILE   : Membuat kuis baru (status draft) pada halaman Kelola Kuis Pengajar.
              - Memastikan dropdown #kuisKelas selalu terisi dan dapat dipilih ulang
                setelah membuat kuis maupun saat kembali dari halaman Kelola Soal.
              - Memperbarui tabel Daftar Kuis secara instan tanpa kehilangan state.
================================================================================
*/

(function () {
    "use strict";

    if (!PengajarCommon.initPage()) return;

    const API_CREATE = "../../backend/api/kuis/create.php";
    const form = document.getElementById("createKuisForm");
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const initialKelasFromUrl = params.get("id_kelas") || "";

    async function initKelasSelect(forceRefresh, preferredValue) {
        const kelasSelect = document.getElementById("kuisKelas");
        if (!kelasSelect) return;

        kelasSelect.disabled = false;
        const kelasList = await PengajarCommon.ensureKelasLoaded(Boolean(forceRefresh));
        const targetVal = preferredValue !== undefined ? preferredValue : initialKelasFromUrl;

        PengajarCommon.fillSelect(
            "kuisKelas",
            kelasList,
            "id_kelas",
            function (item) { return item.nama_kelas; },
            targetVal
        );
        kelasSelect.disabled = false;
    }

    function showCreateSuccessWithLink(messageText, idKuis, idKelas) {
        const el = document.getElementById("createKuisMessage");
        if (!el) return;

        el.hidden = false;
        el.classList.remove("d-none", "alert-danger");
        el.classList.add("alert-success");
        el.style.background = "#e8f8e8";
        el.style.borderColor = "#2e7d32";
        el.style.color = "#1b5e20";

        el.innerHTML = "";
        const span = document.createElement("span");
        span.textContent = messageText + " ";
        el.appendChild(span);

        if (idKuis) {
            const link = document.createElement("a");
            link.href = "kuis-soal.html?id_kuis=" + encodeURIComponent(idKuis) +
                (idKelas ? "&id_kelas=" + encodeURIComponent(idKelas) : "");
            link.className = "btn btn-sm btn-success fw-bold ms-2";
            link.textContent = "Tambah / Kelola Soal Sekarang →";
            el.appendChild(link);
        }
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        PengajarCommon.hideMessage("createKuisMessage");

        const kelasEl = document.getElementById("kuisKelas");
        const idKelas = kelasEl ? parseInt(kelasEl.value, 10) : 0;
        const judul = document.getElementById("kuisJudul").value.trim();
        const deskripsi = document.getElementById("kuisDeskripsi").value.trim();
        const durasi = parseInt(document.getElementById("kuisDurasi").value, 10);
        const waktuMulaiRaw = document.getElementById("kuisWaktuMulai").value;
        const waktuSelesaiRaw = document.getElementById("kuisWaktuSelesai").value;
        const btn = document.getElementById("createKuisButton");

        if (!idKelas || idKelas < 1) {
            PengajarCommon.showMessage("createKuisMessage", "Silakan pilih kelas terlebih dahulu.", "error");
            return;
        }
        if (!judul) {
            PengajarCommon.showMessage("createKuisMessage", "Judul kuis wajib diisi.", "error");
            return;
        }
        if (!durasi || durasi < 1) {
            PengajarCommon.showMessage("createKuisMessage", "Durasi pengerjaan wajib diisi (minimal 1 menit).", "error");
            return;
        }
        if (waktuMulaiRaw && waktuSelesaiRaw && new Date(waktuMulaiRaw) >= new Date(waktuSelesaiRaw)) {
            PengajarCommon.showMessage("createKuisMessage", "Waktu selesai harus lebih akhir dari waktu mulai.", "error");
            return;
        }

        const body = {
            id_kelas: idKelas,
            judul: judul,
            durasi_menit: durasi
        };
        if (deskripsi) body.deskripsi = deskripsi;
        if (waktuMulaiRaw) {
            body.waktu_mulai = PengajarCommon.formatDateTimeLocal(waktuMulaiRaw);
        }
        if (waktuSelesaiRaw) {
            body.waktu_selesai = PengajarCommon.formatDateTimeLocal(waktuSelesaiRaw);
        }

        PengajarCommon.setButtonLoading(btn, true, "Simpan Kuis");

        try {
            const result = await apiRequest(API_CREATE, {
                method: "POST",
                body: body
            });

            const idKuis = result.data && result.data.id_kuis ? result.data.id_kuis : null;

            // Reset field form namun tetap pertahankan daftar pilihan kelas agar siap dipakai lagi
            form.reset();
            const durasiInput = document.getElementById("kuisDurasi");
            if (durasiInput) durasiInput.value = "30";

            await initKelasSelect(false, String(idKelas));

            if (typeof window.pengajarRefreshKuisList === "function") {
                await window.pengajarRefreshKuisList();
            }

            showCreateSuccessWithLink(
                result.message || "Kuis berhasil disimpan sebagai draft dan telah masuk ke Daftar Kuis di bawah.",
                idKuis,
                idKelas
            );
        } catch (error) {
            PengajarCommon.showMessage(
                "createKuisMessage",
                error.message || "Gagal membuat kuis.",
                "error"
            );
        } finally {
            PengajarCommon.setButtonLoading(btn, false, "Simpan Kuis");
            if (kelasEl) kelasEl.disabled = false;
        }
    });

    window.addEventListener("pageshow", function () {
        const kelasEl = document.getElementById("kuisKelas");
        const cur = kelasEl ? kelasEl.value : "";
        initKelasSelect(false, cur);
    });

    initKelasSelect(false, initialKelasFromUrl);
})();
