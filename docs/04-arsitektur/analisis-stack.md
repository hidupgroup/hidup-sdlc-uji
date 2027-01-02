# Analisis tech stack: Pinjam Ruang

| Unsur | Isi |
| --- | --- |
| ID dokumen | ARS-001 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Solution Architect |
| Penyetuju | Pemilik proyek (belum diminta) |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/pinjam-ruang/kebutuhan-teknis.md`, [ADR-001](adr/ADR-001-tech-stack.md) |

## 1. Kesimpulan

Usulan saya **kandidat A: TypeScript dengan Fastify, React, dan PostgreSQL**, karena dua dari tiga engineer dapat merawatnya. Keunggulannya sangat tipis: 390 berbanding 385 untuk Django. Selisih 1,3% itu di bawah batas 10% (Piagam Bagian 5.5 butir 3), sehingga **prototipe wajib dibuat sebelum stack diputuskan**.

Dua hal perlu diputuskan Pemilik proyek lebih dahulu: angka ketersediaan bertentangan dengan angka waktu pemulihan (Bagian 5), dan anggaran hampir habis kalau staging menyala terus (Bagian 4).

## 2. Cara memenuhi dua kebutuhan wajib

Cara ini sama untuk semua kandidat, jadi tidak bergantung pada framework.

- **Tidak ada pesanan ganda.** Basis data yang menolaknya, bukan pemeriksaan di kode aplikasi. PostgreSQL memiliki *exclusion constraint* yang menolak dua rentang waktu bertumpuk untuk ruang yang sama, dan dokumentasinya memakai contoh pemesanan ruang [1]. Dua permintaan pada milidetik yang sama tetap menghasilkan satu pesanan. Rentang memakai batas `[)`, sehingga rapat pukul 09.00–10.00 dan 10.00–11.00 tidak dianggap bertabrakan.
- **Jadwal berubah dalam lima detik.** Layar meminta jadwal setiap tiga detik. Untuk 40 orang bebannya sekitar 13 permintaan per detik, dan untuk 300 orang sekitar 100. WebSocket atau *server-sent events* tidak diusulkan karena menambah koneksi yang harus dijaga tanpa kebutuhan yang menuntutnya.

## 3. Penilaian

Kandidat:

- **A:** Node.js 26 LTS, Fastify 5, React 19 (dibangun dengan Vite), PostgreSQL. Satu layanan melayani API dan halaman.
- **B:** Node.js 26 LTS, Next.js 16, PostgreSQL.
- **C:** Python, Django 5.2 LTS dengan halaman dari server, PostgreSQL.

Semua stack berbasis PHP, misalnya Laravel, dicoret karena dilarang Piagam. Go dan Java tidak diajukan karena tidak ada anggota tim yang terbiasa dengannya.

Nilai 1 (buruk) sampai 5 (sangat baik). Bobot ditetapkan sebelum penilaian.

| Kriteria | Bobot | A | B | C | Dasar nilai |
| --- | --- | --- | --- | --- | --- |
| Kebutuhan wajib | 20 | 4 | 4 | 5 | Semua dapat memakai *exclusion constraint*. Django menyediakannya langsung di model dan migrasi [2]; A dan B menulisnya sendiri dalam SQL |
| Keahlian tim | 25 | 5 | 5 | 2 | Dua engineer TypeScript, satu Python. Pada C, perawatan bergantung pada satu orang |
| Keamanan | 20 | 3 | 2 | 4 | Lihat di bawah tabel |
| Perawatan | 15 | 3 | 3 | 5 | Django 5.2 LTS didukung sampai April 2028 dan 6.2 LTS direncanakan sampai April 2030 [3]. Fastify hanya menjanjikan enam bulan sesudah versi mayor berikutnya [4]. Next.js 16 didukung sampai akhir 2028, tetapi rilis keamanannya sering [5] |
| Biaya | 10 | 4 | 4 | 4 | Server yang dipakai sama |
| Kinerja | 10 | 4 | 4 | 4 | Belum diukur, jadi tidak dibedakan |
| **Jumlah (dari 500)** | **100** | **390** | **370** | **385** | |

**Keamanan.** Versi terbaru keenam paket utama A dan B (Fastify, React, Vite, pg, Zod, Next.js) serta Django tidak memiliki kerentanan yang diketahui pada 2 Januari 2027 [6]. Rekam jejak versi stabil yang terbit sejak 1 Januari 2025:

| Paket | Kerentanan tercatat | Di antaranya kritis |
| --- | --- | --- |
| Fastify | 14 | 0 |
| Next.js | 69 | 7, termasuk eksekusi kode dari jarak jauh tanpa login |
| Django | 54 | Sumbernya tidak memuat tingkat keparahan |

Django mendapat nilai tertinggi karena login, hak akses, dan perlindungan CSRF (*cross-site request forgery*) sudah menjadi satu dengan framework. Pada A, bagian itu dirangkai dari beberapa paket, dan perangkaian itulah risikonya.

**Seberapa kuat hasilnya.** Keahlian tim menentukan pemenangnya. Kalau lima poin bobot dipindahkan dari keahlian tim ke keamanan, C menang 395 berbanding 380. Kalau klien atau tim berencana menambah engineer Python, usulan ini perlu dinilai ulang.

## 4. Tempat menjalankan dan biaya

Amazon Lightsail di Jakarta memenuhi syarat data di Indonesia dan menyediakan PostgreSQL terkelola dengan pemulihan ke titik waktu mana pun dalam tujuh hari terakhir [7]. Itu memenuhi batas kehilangan data 24 jam.

| Komponen | USD per bulan (744 jam) |
| --- | --- |
| Server 2 vCPU, 2 GB | 12,00 |
| PostgreSQL terkelola, 1 GB | 15,00 |
| Snapshot server, perkiraan 20 GB | 1,00 |
| Penyimpanan salinan cadangan, 5 GB | 1,00 |
| Pajak, asumsi 12% | 3,48 |
| **Jumlah** | **32,48, yaitu sekitar Rp601.000** |

Harga diambil dari daftar harga AWS untuk Jakarta [8], dengan kurs JISDOR Rp18.491 pada 31 Desember 2026 [9]. Domain dan pengiriman email belum dihitung. Batas Rp750.000 terlampaui kalau kurs melewati sekitar Rp23.000.

**Staging.** Server staging 1 GB yang menyala terus menambah sekitar Rp145.000, sehingga jumlahnya sekitar Rp745.000 dan hampir tanpa cadangan. Saya mengusulkan staging dibuat saat dibutuhkan, lalu dihapus. Mematikannya saja tidak cukup, karena server yang mati tetap ditagih [12].

**Pilihan lain.** VPS lokal lebih murah, misalnya sekitar Rp105.000 (promosi) sampai Rp315.000 untuk 2 core dan 4 GB [10]. Namun, pencadangan dan pemulihan basis data menjadi pekerjaan tim sendiri, dan lokasi pusat datanya belum saya pastikan.

## 5. Yang perlu diputuskan

1. **Ketersediaan 99,5% dan pemulihan 4 jam tidak dapat dipenuhi bersamaan saat terjadi gangguan besar.** Dengan asumsi 22 hari kerja x 9 jam, 99,5% hanya mengizinkan gangguan sekitar 1 jam per bulan. Satu pemulihan selama 4 jam pada jam kerja sudah melanggarnya. Pilihannya: pemulihan dipercepat menjadi 1 jam, atau target ketersediaan diturunkan. Basis data cadangan otomatis bukan jalan keluar: tambahannya 15 dolar AS, sehingga jumlahnya sekitar Rp911.000. **Pemilik proyek.**
2. Jam kerja yang dimaksud: hari dan pukul berapa? **Pemilik proyek.**
3. Apakah Rp750.000 mencakup pajak dan staging? **Pemilik proyek.**
4. Pegawai masuk memakai akun apa? Kalau klien sudah memiliki akun kantor terpusat, aplikasi sebaiknya memakainya supaya tidak menyimpan kata sandi. **Klien, lewat Pemilik proyek; lalu Security & Privacy Engineer.**
5. Nama dan alamat email kantor pemesan tetap data pribadi umum, walaupun bukan data spesifik. Klasifikasi dan masa simpannya perlu ditetapkan. **Security & Privacy Engineer.**

## 6. Yang belum terbukti

- Kinerja semua kandidat, karena belum ada pengukuran.
- Ekstensi `btree_gist` di Lightsail. Ekstensi itu tersedia di RDS for PostgreSQL [11], tetapi dokumentasi Lightsail yang saya temukan tidak menyebutnya. Versi PostgreSQL tertinggi yang tercatat di sana adalah 16.
- Perlakuan pajak atas tagihan AWS; 12% adalah asumsi.

Dua butir pertama diuji di prototipe (ADR-001). Pajak ditanyakan kepada bagian keuangan. Proyek juga masih di tahap 0, jadi analisis ini adalah bahan awal dan belum dapat diajukan ke Gerbang 4 sebelum Gerbang 1 sampai 3 disetujui.

## Sumber (dicek 2 Januari 2027)

Nomor 4, 6, dan 8 diambil langsung dari sumbernya. Nomor lain dibaca lewat ringkasan hasil pencarian, bukan halaman lengkapnya.

1. PostgreSQL, [Range Types](https://www.postgresql.org/docs/current/rangetypes.html)
2. Django, [PostgreSQL specific database constraints](https://docs.djangoproject.com/en/5.2/ref/contrib/postgres/constraints/)
3. Django, [Download](https://www.djangoproject.com/download/) dan [Annual release cycle](https://www.djangoproject.com/weblog/2026/aug/10/annual-release-cycle/)
4. Fastify, `docs/Reference/LTS.md` di dalam paket npm `fastify` 5.12.10
5. Next.js, [Support Policy](https://nextjs.org/support-policy) dan [rilis keamanan](https://nextjs.org/blog/tag/security)
6. Data kerentanan [registri npm](https://registry.npmjs.org/) dan [PyPI](https://pypi.org/project/Django/)
7. AWS, [Lightsail di Jakarta](https://aws.amazon.com/about-aws/whats-new/2025/08/amazon-lightsail-in-jakarta-region) dan [Databases](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-faq-databases.html)
8. AWS, [daftar harga Lightsail ap-southeast-3](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonLightsail/current/ap-southeast-3/index.json), terbit 7 Desember 2026
9. Bank Indonesia, [JISDOR](https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/default.aspx)
10. IDCloudHost, [VPS](https://idcloudhost.com/en/server-vps/)
11. AWS, [ekstensi RDS for PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-extensions.html)
12. AWS, [penagihan Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-frequently-asked-questions-faq-billing-and-account-management.html)
