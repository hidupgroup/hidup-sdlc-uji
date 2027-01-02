# ADR-001: Tech stack Pinjam Ruang

| Unsur | Isi |
| --- | --- |
| ID dokumen | ADR-001 |
| Versi | v0.1 |
| Status | Draf: usulan, menunggu prototipe dan persetujuan Pemilik proyek |
| Penyusun | Solution Architect |
| Penyetuju | Pemilik proyek (belum menyetujui) |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | [Analisis tech stack](../analisis-stack.md), `.claude/bahan/pinjam-ruang/kebutuhan-teknis.md` |

Jenis perubahan: **Major**, karena proyek baru. Review memerlukan Security & Privacy Engineer, Red Team Auditor, DevOps/SRE, dan pendapat model AI lain.

## Konteks

Pinjam Ruang adalah aplikasi web pemesanan ruang rapat untuk 300 pegawai satu klien, tingkat Standard. Yang menentukan pilihan stack:

- dua orang tidak dapat memesan ruang yang sama pada waktu yang sama;
- jadwal di layar berubah dalam lima detik;
- 95% permintaan di bawah 500 milidetik dengan 40 orang bersamaan;
- biaya paling banyak Rp750.000 per bulan, dengan data di Indonesia kalau tersedia;
- timnya dua engineer TypeScript dan satu engineer Python.

## Kriteria dan bobot

Ditetapkan sebelum kandidat dinilai.

| Kriteria | Bobot |
| --- | --- |
| Kebutuhan wajib | 20 |
| Keahlian tim | 25 |
| Keamanan | 20 |
| Perawatan | 15 |
| Biaya | 10 |
| Kinerja | 10 |

## Kandidat yang dicoret sebelum penilaian lengkap

| Kandidat | Kebutuhan wajib yang tidak dipenuhi | Bukti |
| --- | --- | --- |
| Semua stack berbasis PHP, misalnya Laravel | Larangan PHP | Piagam Bagian 1.3 butir 10 dan Bagian 5.5 butir 1 |

## Kandidat dan penilaian

A: Fastify, React, dan PostgreSQL. B: Next.js dan PostgreSQL. C: Django dan PostgreSQL. Nilai 1 sampai 5; alasannya ada di analisis Bagian 3.

| Kriteria | A | B | C |
| --- | --- | --- | --- |
| Kebutuhan wajib | 4 | 4 | 5 |
| Keahlian tim | 5 | 5 | 2 |
| Keamanan | 3 | 2 | 4 |
| Perawatan | 3 | 3 | 5 |
| Biaya | 4 | 4 | 4 |
| Kinerja (belum diukur) | 4 | 4 | 4 |
| **Skor total (dari 500)** | **390** | **370** | **385** |

Versi dan lisensi kandidat A, dicek 2 Januari 2027 di [registri npm](https://registry.npmjs.org/) dan [nodejs.org](https://nodejs.org/dist/index.json). Tidak ada kerentanan yang diketahui pada versi paket npm ini.

| Komponen | Versi | Lisensi | Gunanya |
| --- | --- | --- | --- |
| Node.js | 26.15.1 LTS, [didukung sampai April 2029](https://nodejs.org/en/blog/release/v26.13.0) | MIT, menurut file LICENSE Node.js 22; versi 26 belum dicek | Menjalankan aplikasi |
| Fastify | 5.12.10 | MIT | API dan halaman statis |
| React | 19.3.1 | MIT | Layar |
| Vite | 8.4.6 | MIT | Membangun layar; tidak berjalan di produksi |
| pg | 8.23.1 | MIT | Akses basis data dengan query berparameter |
| Zod | 4.6.7 | MIT | Validasi masukan |
| TypeScript | 7.1.2 | Apache-2.0 | Pemeriksaan tipe |
| PostgreSQL | Tertinggi yang tersedia di Lightsail, minimal 16 | [PostgreSQL License](https://www.postgresql.org/about/licence/), sejenis BSD dan MIT | Penyimpanan data |

Untuk kandidat C: Django 6.1.4 adalah versi terbaru (BSD-3-Clause), tetapi yang diusulkan seri 5.2 LTS. Penghubung basis datanya, psycopg 3.3.11, berlisensi LGPL-3.0, sehingga perlu dinilai kalau C yang dipilih.

## Prototipe

**Wajib.** Selisih A dan C adalah 5 dari 390, atau 1,3%, di bawah batas 10%. **Prototipe belum dibuat.** Rancangan ini dijalankan Backend Engineer di branch terpisah dengan data palsu, lalu hasilnya saya nilai.

Kedua prototipe berisi hal yang sama: masuk sebagai pegawai atau pengelola, melihat jadwal satu hari, memesan, dan membatalkan. Keduanya diuji pada ukuran server dan basis data di analisis Bagian 4, dengan 20 ruang dan 10.000 pesanan. Kalau uji itu memakai server berbayar, pembuatannya memerlukan izin Pemilik proyek (Piagam Bagian 1.6).

| No. | Yang diuji | Lulus kalau |
| --- | --- | --- |
| 1 | 200 pasang permintaan serentak untuk ruang dan waktu yang bertumpuk | Tepat satu pesanan tersimpan di setiap pasang; yang lain mendapat pesan yang jelas |
| 2 | Pesanan berurutan, misalnya 09.00–10.00 dan 10.00–11.00 | Keduanya tersimpan |
| 3 | Jeda sejak pesanan tersimpan sampai tampil di layar lain | Semua di bawah 5 detik |
| 4 | 40 pengguna aktif selama 10 menit, sementara 300 layar meminta jadwal setiap tiga detik | 95% permintaan di bawah 500 milidetik, tanpa galat |
| 5 | Ekstensi `btree_gist` di PostgreSQL terkelola | Dapat dipasang |
| 6 | Login, hak akses, dan perlindungan CSRF | Seluruhnya memakai paket yang dirawat; tidak ada fungsi keamanan yang ditulis sendiri |

Aturan keputusan, ditetapkan sebelum hasilnya diketahui:

- A dipilih kalau lulus semua uji.
- C dipilih kalau A gagal di satu uji atau lebih, sedangkan C lulus semuanya.
- Kalau keduanya gagal, analisis diulang. Uji 5 yang gagal berarti tempat basis data yang diganti, bukan framework-nya.

## Keputusan

**Belum ada keputusan.** Usulan saya adalah kandidat A, dengan syarat lulus prototipe:

1. TypeScript di server dan di layar: Node.js 26 LTS, Fastify 5, dan React 19.
2. PostgreSQL terkelola, dengan *exclusion constraint* pada ruang dan rentang waktu pesanan yang tidak dibatalkan.
3. Jadwal diperbarui dengan permintaan berkala setiap tiga detik.
4. Dijalankan di Amazon Lightsail Jakarta, sekitar Rp601.000 per bulan termasuk asumsi pajak 12%.

Alasan utamanya adalah perawatan oleh tim: dua orang dapat memperbaiki dan memeriksa kode TypeScript, sedangkan Django bergantung pada satu orang.

## Konsekuensi

### Positif

- Satu bahasa untuk server dan layar.
- Pesanan ganda dicegah basis data, sehingga tetap aman walaupun kode aplikasi keliru.
- Cara memperbarui jadwal tetap sederhana dan tidak memerlukan layanan tambahan.

### Negatif dan risiko

| Risiko | Penanganan |
| --- | --- |
| Login, hak akses, dan CSRF dirangkai dari beberapa paket | Uji 6, lalu review Security & Privacy Engineer |
| Fastify hanya menjanjikan dukungan enam bulan sesudah versi mayor berikutnya | Kenaikan versi mayor dijadwalkan dalam pemeliharaan |
| Satu server: kalau mati, layanan berhenti | Pemulihan diuji sebelum rilis. Pertentangan angka 99,5% dan 4 jam diputuskan Pemilik proyek (analisis Bagian 5) |
| Biaya mengikuti kurs dolar AS | Peringatan tagihan; batas Rp750.000 terlampaui pada kurs sekitar Rp23.000 |
| Alat linter mungkin belum mendukung TypeScript 7 | Dicek saat menyusun lampiran standar kode sebagai ADR-002, sebelum kode pertama |

## Pemeriksaan wajib

- [x] Tidak ada komponen PHP.
- [x] Jumlah kandidat yang dinilai memenuhi Piagam Bagian 5.5 butir 2: tiga kandidat.
- [ ] Prototipe selesai dan dinilai.
- [ ] Disetujui Pemilik proyek (untuk keputusan tech stack).
