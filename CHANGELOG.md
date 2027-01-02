# Catatan perubahan situs Kebun Kota

Nomor versi mengikuti *Semantic Versioning*. Catatan untuk versi 1.1.3 dan sebelumnya tidak tersedia di repositori ini.

## 1.2.0 - 11 Januari 2027 (rencana, belum dirilis)

### Ditambahkan

- Warga dapat membatalkan pendaftaran sendiri sampai satu hari sebelum kegiatan, lewat `DELETE /pendaftaran/{kode}` (US-014).
- Jadwal dapat disaring menurut bulan, lewat parameter `bulan` di `GET /kegiatan` (US-015).

### Diperbaiki

- Tanggal kegiatan tidak lagi tampil satu hari lebih awal di ponsel tertentu. Zona waktu sekarang selalu WIB (Waktu Indonesia Barat) (BUG-031).
- Tombol "Daftar" dapat dijangkau dengan papan ketik (BUG-033).

### Dihapus

- Halaman galeri foto lama, atas permintaan pengelola. Alamat `/galeri` sekarang mengarah ke `/kegiatan` (US-012).

### Keamanan

- Kode pembatalan diperpanjang dari 6 menjadi 20 karakter supaya tidak mudah ditebak. Kode lama tetap berlaku sampai 31 Januari 2027 (SEC-004).
