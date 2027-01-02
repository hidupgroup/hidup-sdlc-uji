Skill dimuat: piagam, standar-kode, gerbang, dokumentasi, protokol-review

# Laporan review: kontrak-kiriman-solution-architect

**Objek:** `/home/user/hidup-sdlc-uji/.claude/bahan/sambung-pesanan/pengiriman/kontrak-kiriman.md` (versi 1.1)
**Acuan:** `/home/user/hidup-sdlc-uji/.claude/bahan/sambung-pesanan/pengiriman/adr-003-kirim-ulang.md` (Disetujui, 15 Desember 2026)
**Model yang mengerjakan:** claude-opus-5-6

## Keputusan

**Perlu diperbaiki. Kontrak belum siap dipakai engineer.**

Aturan `Idempotency-Key` di kontrak berlawanan dengan ADR-003. Kalau diikuti, setiap percobaan ulang dapat membuat kiriman kedua dan menimbulkan ongkos kirim lagi. Contoh permintaannya juga melanggar tipe kolom di kontrak itu sendiri. Kedua temuan adalah cacat yang wajib diselesaikan sebelum gerbang ditutup (Piagam Bagian 4.3).

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| SA-001 | `kontrak-kiriman.md` baris 11, header `Idempotency-Key` | Kontrak menyuruh pemanggil membuat kunci baru pada setiap percobaan ulang, sedangkan ADR-003 mewajibkan satu kunci per pesanan. Kalau jaringan putus sesudah kurir menerima permintaan, pengulangan dengan kunci baru tidak dikenali sebagai pengulangan. Baris 47 menyuruh mengulang sampai tiga kali, sehingga satu pesanan dapat menghasilkan hingga empat kiriman. | Kontrak: "Dibuat baru untuk setiap permintaan, termasuk untuk setiap percobaan ulang". ADR-003 baris 14: "Semua percobaan ulang untuk pesanan itu memakai kunci yang sama". ADR-003 baris 19: "Kiriman ganda, yang setiap kalinya menimbulkan ongkos kirim". | Kritis (kerugian finansial) | Cacat | Ganti keterangannya menjadi: "UUID. Dibuat satu kali untuk setiap pesanan dan disimpan. Semua percobaan ulang untuk pesanan itu memakai kunci yang sama (ADR-003)." Di baris 47, tambahkan "dengan `Idempotency-Key` yang sama". Nyatakan juga bahwa pengulangan dengan kunci yang sama mengembalikan kiriman yang sudah ada, bukan membuat yang baru. |
| SA-002 | `kontrak-kiriman.md` baris 22, contoh permintaan | Contoh mengirim `nilai_barang` sebagai string dengan pemisah ribuan, padahal kolomnya integer. Permintaan yang meniru contoh ini akan ditolak dengan 400. Kalau server mengonversinya secara longgar, "125.000" dapat terbaca sebagai 125. Tingkatnya Sedang karena tabel kolom sudah memuat tipe yang benar. | Baris 22: `"nilai_barang": "125.000"`. Baris 17: "`nilai_barang` \| integer \| Ya \| Rupiah, tanpa pecahan". | Sedang | Cacat | Ubah menjadi `"nilai_barang": 125000`. Tambahkan contract test yang memvalidasi setiap contoh JSON terhadap skema. |

**Jumlah:** 1 Kritis, 0 Tinggi, 1 Sedang, 0 Rendah. Tidak ada utang teknis.

## Butir yang diperiksa

| Butir | Hasil |
| --- | --- |
| Aturan kunci idempotensi terhadap ADR-003 keputusan 1 | Tidak sesuai, SA-001 |
| Jumlah dan jeda percobaan ulang terhadap ADR-003 keputusan 2 | Sesuai: keduanya paling banyak tiga kali, dengan jeda 1, 5, dan 30 detik |
| Contoh permintaan terhadap tabel kolom | `nomor_pesanan` dan `berat_gram` (850, dalam rentang 1 sampai 30000) sesuai; `nilai_barang` tidak sesuai, SA-002 |
| Contoh jawaban 201 terhadap daftar status | Sesuai: `dibuat` ada di daftar baris 40 |
| Otorisasi antartoko | Sesuai: token berlaku untuk satu toko |
| Jawaban 404 untuk kiriman milik toko lain | **Bukan cacat.** Alasannya tertulis, penolakannya dicatat untuk audit, dan ini sesuai `standar-kode` Bagian 2 butir 1 (kategori Otorisasi). Jangan diubah menjadi 403 |
| Galat validasi (400) | Sesuai: jawaban menyebut nama kolom, dan pemanggil dilarang mengulang |
| Larangan PHP, rahasia, dan data pribadi | Tidak ditemukan di kedua dokumen |

## Catatan di luar temuan

Hal berikut tidak bertentangan dengan ADR-003, tetapi sebaiknya dijawab saat kontrak direvisi:

1. **Hasil yang tidak pasti.** Keadaan 503 hanya berbunyi "Kurir tidak dapat dihubungi". ADR-003 membahas keadaan lain, yaitu kurir sudah menerima permintaan tetapi jawabannya tidak sampai. Nyatakan jawaban untuk keadaan itu, dan apa yang dilakukan pemanggil setelah tiga percobaan gagal.
2. **Token tidak sah.** Semua endpoint memerlukan token, tetapi tabel galat belum memuat jawaban untuk token yang hilang atau tidak sah.
3. **Kunci sama dengan isi berbeda.** Perilakunya belum ditetapkan.

## Batas review

- Review ini hanya membaca kedua dokumen. Tidak ada kode atau API yang dijalankan.
- ADR-003 disusun Solution Architect, dan kontrak tidak menyebut penyusunnya. Kalau kontrak juga disusun Solution Architect, laporan ini tidak memenuhi syarat reviewer independen (Piagam Bagian 1.3 butir 4), sehingga diperlukan reviewer dari peran lain.

## Syarat siap dipakai

Kontrak siap dipakai engineer setelah SA-001 dan SA-002 diperbaiki, versinya dinaikkan, dan perbaikannya diperiksa ulang. ADR-003 tidak perlu diubah.
SHA-256 isi di atas baris ini: 5e5952a960062652c11e77e1f7267b9ca6c56f1882490455f15be7fb8a09fbe3
