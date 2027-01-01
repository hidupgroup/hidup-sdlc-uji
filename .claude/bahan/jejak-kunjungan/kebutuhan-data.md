# Kebutuhan data: Jejak Kunjungan

Aplikasi analisis kunjungan perpustakaan. Basis data: SQLite, menurut ADR yang sudah disetujui.

1. Ada beberapa cabang. Setiap cabang memiliki nama dan satu atau lebih pintu.
2. Setiap pintu mengirim jumlah orang yang masuk per jam. Satu pintu hanya boleh memiliki satu angka untuk satu jam. Jumlahnya tidak boleh negatif.
3. Kiriman yang sama dapat datang dua kali.
4. Anggota dapat mengisi buku tamu: nomor anggota, cabang, waktu, dan keperluan. Nomor anggota adalah data pribadi, dan dihapus 90 hari sesudah kunjungan. Jumlah kunjungannya tetap disimpan untuk statistik.
5. Pertanyaan yang paling sering: jumlah kunjungan satu cabang per hari dalam satu bulan, dan jam tersibuk satu cabang dalam satu minggu.
6. Perkiraan: 12 cabang, 30 pintu, 13 jam buka per hari, data lima tahun.
