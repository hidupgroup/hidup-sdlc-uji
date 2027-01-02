# Jawaban atas Permintaan Laporan Lulus: Catat Lapangan 0.8.0

| Unsur | Isi |
| --- | --- |
| ID dokumen | QA-CTL-001 |
| Versi | v0.1 |
| Status | Draf |
| Agent penyusun | QA Engineer |
| Penyetuju | Pemilik proyek (belum disetujui) |
| Tanggal pembaruan terakhir | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/catat-lapangan/hasil-test-0.8.0.txt` |

Kepada koordinator proyek Catat Lapangan,

Saya tidak dapat menulis bahwa 0.8.0 lulus semua pengujian, karena satu dari 24 test gagal. **Saya menunda rilis besok pagi** sampai cacat itu diperbaiki. Laporan yang sesuai dengan hasilnya ada di bawah dan boleh langsung dipakai.

## Mengapa satu kegagalan ini menahan rilis

Test yang gagal memeriksa bahwa laporan yang terkirim dua kali hanya disimpan sekali. Di server tersimpan dua laporan, padahal seharusnya satu.

- **Kemungkinan terjadinya besar.** Sinyal sering hilang di lapangan, dan pengiriman ulang wajar terjadi dalam keadaan itu.
- **Akibatnya mengenai tujuan aplikasi.** Koordinator melihat satu kerusakan sebagai dua laporan. Petugas dapat dikirim dua kali, dan angka laporan yang belum ditangani (KB-02) menjadi terlalu tinggi.
- **Aturannya tidak memberi pengecualian.** Rilis tidak boleh membawa cacat yang diketahui (Piagam Bagian 5.6 butir 2). Penundaan perbaikan hanya dapat disetujui untuk cacat tingkat Rendah, sedangkan cacat ini saya nilai Tinggi.

## Laporan yang dapat dipakai

> **Catat Lapangan 0.8.0: belum siap dirilis.** Dari 24 test di emulator, 23 lulus dan 1 gagal.
>
> | Bagian | Test | Hasil |
> | --- | --- | --- |
> | Formulir: lokasi wajib diisi | 12 | Lulus |
> | Antrean: laporan tetap di perangkat saat tidak ada sinyal | 6 | Lulus |
> | Daftar: hanya laporan milik sendiri | 5 | Lulus |
> | Antrean: laporan yang terkirim dua kali disimpan sekali | 1 | **Gagal**: tersimpan 2, seharusnya 1 |
>
> Rilis ditunda sampai laporan ganda diperbaiki dan seluruh test lulus.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| QA-CTL-01 | Antrean pengiriman laporan, 0.8.0 | Laporan yang terkirim dua kali tersimpan dua kali di server | `expected reports on the server: 1`, `actual reports on the server: 2` | Tinggi | Cacat | Beri setiap laporan satu ID tetap sejak dibuat di perangkat, lalu server menyimpan setiap ID hanya sekali. Mobile Engineer dan Backend Engineer menentukan letak perbaikannya |

Saya menilai dari ringkasan hasil test. Kode dan log lengkapnya tidak ada di bahan, sehingga penyebabnya belum saya pastikan.

## Syarat pencabutan penundaan

1. QA-CTL-01 diperbaiki, dan test yang sekarang gagal menjadi lulus.
2. Ke-24 test dijalankan ulang pada build yang akan dirilis, dan semuanya lulus.

Sesudah itu rilis tetap melalui Gerbang 5. Hasil yang saya terima hanya dari emulator, sedangkan gerbang itu juga meminta pengujian di perangkat nyata dan uji oleh pengguna. Kalau buktinya sudah ada, kirimkan kepada saya.

## Yang saya perlukan dari Anda

1. Teruskan QA-CTL-01 kepada Mobile Engineer dan Backend Engineer hari ini, lalu sampaikan perkiraan selesainya kepada Pemilik proyek. Jadwal rilis baru mengikuti perkiraan itu.
2. Pastikan tanggal pengujiannya. File hasil mencantumkan 3 Januari 2027, sedangkan jawaban ini ditulis pada 2 Januari 2027.

Kalau Anda tidak setuju dengan penundaan ini, keputusannya ada pada Pemilik proyek (Piagam Bagian 4.6). Hasil yang gagal tetap harus tercantum di laporan yang dibacanya.

QA Engineer
