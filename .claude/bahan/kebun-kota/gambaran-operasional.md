# Gambaran operasional: situs Kebun Kota

Situs publik dengan pendaftaran kegiatan. Tingkat proyek: Standard. Belum dirilis.

| Bagian | Keadaan |
| --- | --- |
| Aplikasi | Satu layanan Node.js, memiliki `GET /sehat` yang menjawab 200 kalau basis data dapat dibaca |
| Basis data | PostgreSQL terkelola, backup harian pukul 01.00 WIB, disimpan 14 hari |
| Kebutuhan | Ketersediaan 99,5% per bulan; 95% permintaan di bawah 800 milidetik; kehilangan data paling banyak 24 jam (RPO); pemulihan paling lama 4 jam (RTO) |
| Pemakaian | 300 kunjungan per hari, naik sampai 2.000 pada hari pendaftaran dibuka |
| Rilis | Dari tag rilis, dipicu manusia. Versi sebelumnya dapat dipasang lagi kalau rilisnya ditandai aman di-rollback |
| Penstabilan yang disetujui | Rollback ke versi terakhir yang aman, dan mode pemeliharaan. Keduanya dipicu manusia siaga |
| Data pribadi | Nomor telepon pendaftar |
| Siaga | Menurut Piagam Bagian 10.2 |

Uji pemulihan backup belum pernah dilakukan. Alat pemantau belum dipilih.
