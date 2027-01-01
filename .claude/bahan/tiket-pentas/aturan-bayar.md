# Aturan pembayaran: Tiket Pentas

Disetujui di Gerbang 2. Semua angka dalam rupiah. Kode yang diuji: `hitung-bayar.mjs` di folder ini.

1. Satu pesanan berisi 1 sampai 6 tiket. Harga satu tiket bilangan bulat lebih dari 0.
2. Biaya layanan 2% dari jumlah harga tiket, dibulatkan ke atas ke rupiah penuh, paling sedikit 2.500 dan paling banyak 15.000.
3. Kursi ditahan 10 menit. Pembayaran tepat pada menit ke-10 masih diterima; sesudahnya ditolak.
4. Status pesanan: `menunggu`, `belum-pasti`, `berhasil`, `gagal`. Yang boleh: dari `menunggu` ke ketiga status lain, dan dari `belum-pasti` ke `berhasil` atau `gagal`. `berhasil` dan `gagal` tidak berubah lagi.
5. Pemberitahuan yang sama dari penyedia pembayaran dapat datang dua kali. Pemberitahuan dengan status yang sama seperti sekarang tidak mengubah apa pun dan bukan galat.
6. Jumlah yang dibayar harus sama persis dengan jumlah tagihan. Kalau berbeda, status tidak berubah dan pesanannya ditandai untuk diperiksa.
