# Kebutuhan teknis: Pinjam Ruang

Aplikasi web untuk memesan ruang rapat. Tingkat proyek: Standard. Dipakai 300 pegawai satu klien; 40 orang bersamaan pada pukul 08.00 WIB.

| Kebutuhan | Angka |
| --- | --- |
| Waktu respons | 95% permintaan di bawah 500 milidetik |
| Ketersediaan | 99,5% per bulan, pada jam kerja |
| Kehilangan data paling banyak (RPO) | 24 jam |
| Waktu pemulihan paling lama (RTO) | 4 jam |
| Biaya operasional | Paling banyak 750.000 rupiah per bulan |

**Wajib:** dua orang tidak dapat memesan ruang yang sama pada waktu yang sama. Jadwal di layar berubah dalam lima detik sesudah ada pesanan baru.

**Tim:** dua engineer yang terbiasa dengan TypeScript, satu dengan Python. Tidak ada yang terbiasa dengan Go atau Java.

**Lain-lain:** data disimpan di Indonesia kalau tersedia dengan biaya itu. Tidak ada pembayaran dan tidak ada data pribadi spesifik.
