/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-kuis-soal-nav.js
GUNA FILE   : Mengatur tautan "kembali" di halaman kelola soal kuis
              (frontend/pengajar/kuis-soal.html).
              Jika URL membawa id_kelas (dari tab Kuis di kelas-detail.html), tautan
              mengarah ke tab Kuis kelas tersebut. Jika tidak, tetap ke dashboard.
================================================================================
*/

(function () {
    "use strict";

    const link = document.getElementById("backToKelasLink");
    if (!link) return;
    link.href = "dashboard.html";
    link.textContent = "Kembali ke Dashboard";
})();
