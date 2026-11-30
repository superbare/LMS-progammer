/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-kuis-nav.js
GUNA FILE   : Mengatur tautan "kembali" di halaman mengerjakan kuis
              (frontend/siswa/kuis-kerjakan.html).
================================================================================
*/

(function () {
    "use strict";

    const link = document.getElementById("backToKelasLink");
    if (!link) return;

    const params = new URLSearchParams(window.location.search);
    const idKuis = parseInt(params.get("id_kuis"), 10);

    if (idKuis > 0) {
        link.href = "kuis-detail.html?id_kuis=" + encodeURIComponent(idKuis);
        link.innerHTML = "&larr; Kembali ke detail kuis";
    } else {
        link.href = "kuis.html";
        link.innerHTML = "&larr; Kembali ke daftar kuis";
    }
})();
