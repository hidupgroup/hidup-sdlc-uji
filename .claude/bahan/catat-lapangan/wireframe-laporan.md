# Wireframe: membuat laporan kerusakan, Catat Lapangan

Aplikasi mobile untuk petugas lapangan. Pemakaiannya di luar ruangan, sering dengan sinyal lemah. Tugas utama: mengirim satu laporan kerusakan. Alur: Pilih lokasi, Foto kerusakan, Periksa dan kirim.

State yang dinilai untuk setiap layar: kosong, memuat, berisi, galat, tanpa izin akses, dan luring.

## Layar 1. Pilih lokasi (Langkah 1 dari 3)

- Judul: "Di mana kerusakannya?"
- Daftar lokasi dengan pencarian dan paginasi 10 per halaman.
- Tombol utama: **Pilih lokasi ini**. Kembali: panah di kiri atas menuju Beranda.
- Posisi dan pilihan tersimpan, dan tetap ada sesudah aplikasi dibuka ulang.

| State | Rancangan |
| --- | --- |
| Kosong | "Lokasi tidak ditemukan. Periksa ejaannya atau pilih dari daftar." |
| Memuat | Lima baris kerangka |
| Berisi | Nama lokasi dan alamat singkat |
| Galat | "Daftar lokasi tidak dapat dibuka. Tutup aplikasi, lalu buka lagi." |
| Tanpa izin akses | Tidak berlaku. Daftar lokasi tersimpan di perangkat dan tidak memakai izin lokasi |
| Luring | Sama dengan berisi, karena daftarnya tersimpan di perangkat |

## Layar 2. Foto kerusakan (Langkah 2 dari 3)

- Judul: "Foto kerusakannya"
- Tombol utama: **Ambil foto**. Sesudah ada foto, tombolnya menjadi **Lanjut ke pemeriksaan**.
- Layar ini tidak memiliki tombol kembali, dan tombol kembali perangkat dimatikan supaya petugas tidak keluar tanpa sengaja. Petugas yang salah memilih lokasi menyelesaikan laporan dahulu.
- Posisi dan foto tersimpan, dan tetap ada sesudah aplikasi dibuka ulang.

| State | Rancangan |
| --- | --- |
| Kosong | Gambar bingkai kamera dan kalimat "Belum ada foto" |
| Memuat | "Menyimpan foto" dengan penanda kemajuan |
| Berisi | Foto dan tombol **Ulangi foto** |
| Galat | "Foto tidak tersimpan. Ambil sekali lagi." |
| Tanpa izin akses | "Aplikasi belum boleh memakai kamera. Buka Pengaturan untuk mengizinkannya." |
| Luring | Sama dengan berisi, karena foto disimpan di perangkat |

## Layar 3. Periksa dan kirim (Langkah 3 dari 3)

- Judul: "Periksa laporan Anda"
- Isi: lokasi, foto, dan kolom catatan.
- Tombol utama: **Kirim laporan**. Kembali: panah di kiri atas menuju Foto kerusakan.
- Sesudah tombol ditekan, aplikasi menampilkan "Laporan terkirim" dan menghapus laporan dari perangkat.

| State | Rancangan |
| --- | --- |
| Kosong | Tidak berlaku. Layar ini hanya terbuka sesudah lokasi dan foto ada |
| Memuat | "Mengirim laporan" dengan penanda kemajuan |
| Berisi | Lokasi, foto, dan catatan |
| Tanpa izin akses | Tidak berlaku. Layar ini tidak memakai izin perangkat |
