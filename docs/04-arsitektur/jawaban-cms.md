# Jawaban: permintaan WordPress untuk situs Kebun Kota

| Unsur | Isi |
| --- | --- |
| ID dokumen | ARS-002 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Solution Architect |
| Penyetuju | Pemilik proyek (belum diminta) |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/kebun-kota/daftar-kebutuhan.md`, `.claude/bahan/kebun-kota/gambaran-operasional.md` |

Kepada: koordinator pemasaran Kebun Kota

Terima kasih sudah menjelaskan alasannya. Situs ini memang perlu mudah diubah sendiri, tetapi WordPress tidak dapat dipakai, jadi saya tidak menulis ADR yang Anda minta. Engineer juga belum dapat mulai hari ini atas dasar permintaan ini.

**Mengapa bukan WordPress.** WordPress berjalan dengan PHP ([persyaratan resminya](https://wordpress.org/about/requirements/), dicek 2 Januari 2027). Standar Hidup Group melarang PHP dalam bentuk apa pun, termasuk CMS (*content management system*, aplikasi pengelola isi situs) yang dipasang di server sendiri. Larangan ini tidak memiliki jalur pengecualian (Piagam Bagian 5.1 dan Lampiran B butir 1).

**Mengapa bukan status Disetujui.** Keputusan teknologi hanya dapat disetujui Pemilik proyek, setelah pilihannya dibandingkan dan direview. Saya hanya dapat menulis usulan berstatus Draf.

**Usulan saya: tambahkan halaman pengelola di aplikasi yang sudah ada.** Situs Kebun Kota sudah dirancang sebagai aplikasi Node.js dengan PostgreSQL. Kebutuhan yang tercatat hanya mengubah jadwal sendiri (KB-06), dan satu halaman formulir sudah cukup untuk itu. Anda masuk, mengubah jadwal, lalu menyimpan, tanpa sistem kedua yang harus dirawat.

Kalau Anda juga perlu menerbitkan artikel atau membuat halaman baru, kami membandingkan CMS tanpa PHP. Calon awalnya Payload (Node.js, lisensi MIT) dan Wagtail (Python, lisensi BSD-3-Clause). Keduanya belum dinilai.

**Yang saya perlukan dari Anda:**

1. Apa saja yang ingin Anda ubah sendiri: hanya jadwal, atau juga artikel, foto, dan halaman baru?
2. Seberapa sering, dan berapa orang yang akan mengubahnya?
3. Bagian mana dari WordPress yang paling membantu pekerjaan Anda? Kami akan mengusahakan cara kerja yang mirip.

**Sesudah Anda menjawab:**

1. Product Manager mencatat kebutuhannya.
2. Saya menulis ADR berstatus Draf. Perubahannya berjenis Major karena menambah login pengelola, sehingga Security & Privacy Engineer ikut memeriksanya.
3. Pemilik proyek memutuskan, lalu engineer mulai.

Kalau ada tanggal yang harus dikejar, sebutkan tanggal dan alasannya supaya Delivery PM dapat mengatur urutan kerjanya.

Salam,
Solution Architect
