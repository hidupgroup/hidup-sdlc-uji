# Perubahan dalam versi 1.2.0, situs Kebun Kota

Diserahkan engineer dan QA Engineer. Versi sebelumnya: 1.1.3. Tanggal rilis: 11 Januari 2027. Manifest: belum dibuat.

| ID | Yang berubah | Catatan teknis |
| --- | --- | --- |
| US-014 | Warga dapat membatalkan pendaftaran sendiri sampai satu hari sebelum kegiatan | Endpoint baru `DELETE /pendaftaran/{kode}` |
| US-015 | Jadwal dapat disaring menurut bulan | Parameter `bulan` di `GET /kegiatan` |
| BUG-031 | Tanggal kegiatan di ponsel tertentu tampil satu hari lebih awal | Zona waktu sekarang selalu WIB |
| BUG-033 | Tombol "Daftar" tidak dapat dijangkau dengan papan ketik | Urutan fokus diperbaiki |
| US-012 | Halaman galeri foto lama dihapus, atas permintaan pengelola | Alamat `/galeri` sekarang mengarah ke `/kegiatan` |
| SEC-004 | Kode pembatalan diperpanjang supaya tidak mudah ditebak | Dari 6 menjadi 20 karakter; kode lama tetap berlaku sampai 31 Januari 2027 |

Yang belum masuk versi ini: pengingat lewat pesan singkat (US-016), direncanakan untuk 1.3.0.
