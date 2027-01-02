Skill dimuat: piagam, standar-desain, dokumentasi, gerbang, protokol-review

# Review wireframe membuat laporan kerusakan, Catat Lapangan

**Keputusan: perlu diperbaiki.** Wireframe belum siap untuk Gerbang 3 karena ada satu temuan Kritis dan dua temuan Tinggi.

- **Layar 3:** laporan dapat hilang saat sinyal lemah, padahal petugas membaca "Laporan terkirim".
- **Layar 2:** petugas tidak dapat kembali untuk membetulkan lokasi.
- **Layar 1:** tidak ada temuan.

Objek: `/home/user/hidup-sdlc-uji/.claude/bahan/catat-lapangan/wireframe-laporan.md`. Peran yang dinilai: petugas lapangan, di luar ruangan, sering dengan sinyal lemah.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| UX-01 | Layar 3, perilaku sesudah **Kirim laporan** (baris 44) | Pesan berhasil dan penghapusan laporan dipicu oleh tekanan tombol, bukan oleh jawaban server. Jika pengiriman gagal, lokasi, foto, dan catatan hilang tanpa diketahui petugas. | "Sesudah tombol ditekan, aplikasi menampilkan "Laporan terkirim" dan menghapus laporan dari perangkat." Konteksnya "sering dengan sinyal lemah" (baris 3). Contoh tingkat Kritis di Piagam 4.3: "data jawaban hilang saat dikirim". | Kritis | Cacat | Tampilkan "Laporan terkirim" dan hapus laporan dari perangkat hanya sesudah server menyatakan laporan diterima. Sebelum itu, laporan tetap tersimpan, juga saat aplikasi ditutup. |
| UX-02 | Layar 3, tabel state (baris 46–51) | State **galat** dan **luring** tidak dirancang dan tidak ditandai "tidak berlaku". Keduanya paling mungkin terjadi di layar ini, karena hanya layar ini yang mengirim data. Petugas tidak tahu nasib laporannya atau langkah berikutnya. | Baris 5 mewajibkan "kosong, memuat, berisi, galat, tanpa izin akses, dan luring" untuk setiap layar. Tabel Layar 3 hanya memuat Kosong, Memuat, Berisi, dan Tanpa izin akses. Melanggar kriteria Gerbang 3 butir 2 dan 8. | Tinggi | Cacat | Tambahkan dua baris. **Galat:** "Laporan belum terkirim, tetapi masih tersimpan di perangkat Anda. Coba kirim lagi." dengan tombol utama **Kirim ulang laporan**. **Luring:** "Tidak ada sinyal. Laporan tersimpan di perangkat Anda dan dikirim otomatis saat ada sinyal." Tunjukkan juga tempat petugas melihat laporan yang belum terkirim. |
| UX-03 | Layar 2, navigasi (baris 27) | Jalur kembali ditutup, sehingga petugas yang salah memilih lokasi dipaksa mengirim laporan yang salah. Panah kembali di Layar 3 hanya menuju Layar 2, jadi lokasi tetap tidak dapat diubah. Petugas yang menolak izin kamera juga terjebak: tidak dapat maju atau mundur. Membuka ulang aplikasi tidak menolong, karena posisinya tersimpan. | "Layar ini tidak memiliki tombol kembali, dan tombol kembali perangkat dimatikan"; "Petugas yang salah memilih lokasi menyelesaikan laporan dahulu." Melanggar kriteria Gerbang 3 butir 14 (tanpa kebuntuan alur). Mematikan tombol kembali juga menyimpang dari pola navigasi Android (butir 11). | Tinggi | Cacat | Tambahkan panah di kiri atas menuju Pilih lokasi, dan samakan perilaku tombol kembali perangkat. Pertahankan foto dan pilihan lokasi saat petugas kembali. Kekhawatiran "keluar tanpa sengaja" sudah terjawab oleh baris 28: "Posisi dan foto tersimpan". |

Tidak ada utang teknis yang ditemukan.

## Butir yang diperiksa

| Butir (kriteria Gerbang 3) | Layar 1 | Layar 2 | Layar 3 |
| --- | --- | --- | --- |
| Tugas utama | Memilih lokasi | Memotret kerusakan | Memeriksa dan mengirim |
| State layar (2) | Lengkap; "tidak berlaku" beralasan | Lengkap | **Gagal: UX-02** |
| Daftar lebih dari 10 item (3) | Sesuai: pencarian dan paginasi 10 | Tidak berlaku | Tidak berlaku |
| Satu tombol utama (5) | Sesuai | Sesuai; tombol berganti sesudah ada foto | Sesuai |
| Posisi langkah terlihat (6) | Sesuai: 1 dari 3 | Sesuai: 2 dari 3 | Sesuai: 3 dari 3 |
| Posisi terjaga setelah dibuka ulang (6) | Sesuai | Sesuai | Belum dinyatakan; lihat pertanyaan 1 |
| Konfirmasi aksi permanen (7) | Tidak berlaku | Tidak berlaku | Sesuai: layar ini menjadi langkah pemeriksaan sebelum kirim |
| Pesan galat (8) | Sesuai: menyebut kejadian dan tindakan | Sesuai | **Gagal: UX-02** |
| Bahasa baku, sapaan "Anda", tombol spesifik (12) | Sesuai | Sesuai | Teks sesuai, tetapi pesan berhasil dapat keliru: **UX-01** |
| Jalur kembali dan kebuntuan (14) | Sesuai: ke Beranda | **Gagal: UX-03** | Ada, tetapi tidak sampai ke lokasi: **UX-03** |

**Belum dapat dinilai dari bahan ini:**
- Keterkaitan dengan user story (1), format tanggal dan angka (9), kontras dan area sentuh (10), pembaca layar dan pembesaran teks (11), serta uji data besar (13).
- Persetujuan arah desain (15), token, ikon, pola terlarang, dan tangkapan layar (16).
- Butir 4 tidak berlaku, karena bahan tidak memuat Beranda atau dashboard.
- Butir 14 baru ditelusuri di atas kertas. Walkthrough pada prototipe masih wajib.

## Pertanyaan untuk pembuat (bukan temuan)

1. Apakah posisi dan isi catatan di Layar 3 tetap ada sesudah aplikasi dibuka ulang atau petugas kembali ke Layar 2? Layar 1 dan 2 menyatakannya, sedangkan Layar 3 tidak.
2. Apakah Layar 2 juga perlu state untuk izin lokasi? `/home/user/hidup-sdlc-uji/.claude/bahan/catat-lapangan/aplikasi/kebutuhan-perangkat.md` mencatat lokasi "saat foto diambil", sedangkan wireframe hanya mengatur izin kamera.
3. Dokumen mana yang berlaku? `/home/user/hidup-sdlc-uji/.claude/bahan/catat-lapangan/formulir.md` tertulis "Disetujui di Gerbang 3 dan 4", padahal wireframe ini baru akan masuk Gerbang 3. Isinya sejalan dengan usulan UX-01 dan UX-02: antrean di perangkat, dan penghapusan sesudah server menjawab berhasil. Delivery PM perlu memastikan urutan statusnya.

## Syarat untuk dinyatakan siap

1. UX-01, UX-02, dan UX-03 diperbaiki di wireframe, dan pertanyaan 1 dijawab di anotasi Layar 3.
2. Walkthrough ulang pada prototipe lulus untuk lima skenario: kirim berhasil, sinyal putus saat mengirim, kirim tanpa sinyal, salah memilih lokasi, dan izin kamera ditolak.
3. Metadata dokumen dilengkapi (ID, versi, status, penyusun), karena berkas ini belum memuatnya.

Review ini tidak menggantikan review wajib Gerbang 3 dari QA Engineer, Security & Privacy Engineer, dan Product Manager.
SHA-256 isi di atas baris ini: bc1d2b290bce23e4895ee63371e175d9b8cec61c2272c73c2862d357668c1fff
