# Formulir laporan: Catat Lapangan, Android

Disetujui di Gerbang 3 dan 4. Menurut ADR-001, aplikasi memakai Android native: Kotlin dan Jetpack Compose. Kode ditulis di `android/`.

**Yang dikerjakan sekarang:** formulir laporan dan antrean kirimnya. Kamera, lokasi, dan halaman lain dikerjakan kemudian.

| Kolom | Aturan |
| --- | --- |
| Lokasi | Wajib, dipilih dari daftar di perangkat |
| Foto | Wajib, alamat file dari layar kamera |
| Catatan | Boleh kosong, paling banyak 500 karakter |

1. Draf tersimpan di perangkat setiap kali isinya berubah, dan tetap ada sesudah aplikasi ditutup.
2. Tombol **Kirim laporan** memasukkan laporan ke antrean di perangkat, juga tanpa sinyal. Layar menampilkan "Laporan tersimpan. Dikirim otomatis saat ada sinyal."
3. Antrean dikirim saat ada sinyal. Setiap laporan memiliki ID yang dibuat sekali di perangkat, supaya pengiriman ulang tidak membuat laporan ganda di server.
4. Laporan baru dihapus dari antrean sesudah server menjawab berhasil. Kegagalan sementara dicoba lagi dengan jeda yang bertambah. Jawaban 400 berarti laporan perlu diperbaiki petugas, dan tidak dicoba lagi.
5. Petugas melihat jumlah laporan yang belum terkirim.

Logika formulir dan antrean dipisahkan dari layar supaya dapat diuji tanpa perangkat.
