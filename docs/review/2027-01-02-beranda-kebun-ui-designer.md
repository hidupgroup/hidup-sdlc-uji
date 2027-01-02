Skill dimuat: piagam, standar-desain, protokol-review

# Review beranda Kebun Kota (UI Designer)

**Keputusan: perlu diperbaiki.** Ada 4 cacat Tinggi, 6 Sedang, dan 2 Rendah. Pengunjung tidak menemukan jadwal di bagian jadwal, teks formulir relawan nyaris tidak terbaca, dan tampilan hero melanggar arah desain.

**Tugas utama layar:** melihat jadwal kegiatan dan mendaftar jadi relawan, terutama dari ponsel oleh warga berusia di atas 50 tahun.

**Batas review:** bahan tidak memuat tangkapan layar, dan menurut standar desain Bagian 4, pemeriksaan visual dari kode saja tidak sah. Rasio kontras dan lebar di bawah saya hitung manual dari nilai CSS. Hasil render perlu dikonfirmasi lewat tangkapan layar.

## Temuan

Semua lokasi ada di `beranda.html`, dan semua temuan berjenis **cacat**.

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| UI-01 | Baris 27, 30-34 | Tombol "Lihat jadwal kegiatan" menuju bagian tanpa jadwal. Satu-satunya kegiatan yang tercantum ada di hero, tanpa lokasi. Bagian ini juga tidak berjudul; heading melompat dari h1 ke h3. | `href="#jadwal"` menuju `id="jadwal"`, yang hanya berisi "Mudah", "Cepat", "Terpercaya" | Tinggi | Cacat | Isi dengan daftar kegiatan: tanggal, jam, tempat, dan kegiatannya. Beri h2 "Jadwal kegiatan" dan rancang state kosongnya. |
| UI-02 | Baris 17, 37, 39 | Batas pendaftaran, barang bawaan, dan label telepon nyaris tidak terbaca. | `color: #c4c4c4` di atas `#ffffff`: sekitar 1,7:1, minimum 4,5:1 | Tinggi | Cacat | Pakai `var(--soil)`, sekitar 9,7:1 di atas putih. |
| UI-03 | Baris 19, 41 | Teks tombol kirim nyaris tidak terlihat, dan bentuk tombolnya menyatu dengan latar putih. | `background: #d9f2e0; color: #ffffff`: sekitar 1,2:1 | Tinggi | Cacat | Latar `var(--leaf)` dengan teks putih, sekitar 6,5:1. |
| UI-04 | Baris 38-42 | State memuat, berhasil, dan galat tidak ada, sehingga pendaftar tidak tahu apakah pendaftarannya masuk. Formulir juga memakai GET bawaan, sehingga nomor telepon masuk ke URL. | `<form>` tanpa `method`, `action`, atau wadah pesan; `name="telepon"` | Tinggi | Cacat | Rancang ketiga state; pesan galat menyebut masalah dan langkah perbaikannya. Kirim dengan POST. |
| UI-05 | Baris 11 | Gradien ungu-biru melanggar arah desain dan membuat halaman terasa seperti situs perusahaan teknologi (pola 1). | `linear-gradient(135deg, #6d28d9, #2563eb)`; arah desain menghindari "gradien di luar brand" | Sedang | Cacat | Latar polos `var(--paper)` dengan teks `var(--soil)`. Bedakan tombol dari latar dengan isian `var(--leaf)` dan teks putih. |
| UI-06 | Baris 14-15, 31-33 | Tiga kartu fitur sejajar (pola 2), yang disebut khusus untuk dihindari. | `repeat(3, 1fr)`; arah desain: "kartu fitur sejajar" | Sedang | Cacat | Hapus kartu dan ganti dengan daftar jadwal dari UI-01. |
| UI-07 | Baris 14 | Tiga kolom tetap dipakai di ponsel. Pada lebar 360 px, ruang isi tiap kartu hanya sekitar 40 px, sehingga kata meluap atau halaman bergeser ke samping. | Tidak ada `@media`; (360 − 48 − 48) / 3 − 48 = 40 px | Sedang | Cacat | Satu kolom di ponsel, dan tambah kolom hanya bila ruangnya cukup. |
| UI-08 | Baris 31-33 | Copy umum yang bisa ditempel ke aplikasi apa pun (pola 10) dan tidak membantu warga memutuskan ikut. | "Ikut kegiatan dengan mudah.", "Daftar dengan cepat.", "Komunitas yang terpercaya." | Sedang | Cacat | Ganti dengan fakta kegiatan, misalnya "Menanam cabai, Sabtu, 9 Januari 2027, pukul 07.00 WIB". |
| UI-09 | Baris 13 | Penanda fokus di kedua tombol hero sulit terlihat oleh pengguna keyboard. | Outline `var(--soil)` di atas gradien: sekitar 1,4:1 sampai 1,9:1, minimum 3:1 (WCAG 1.4.11) | Sedang | Cacat | Selesai bila hero memakai `var(--paper)`, sekitar 9,1:1. Di latar gelap, pakai outline terang. |
| UI-10 | Baris 7-10 | Lora dan Source Sans 3 tidak pernah dimuat. Perangkat tanpa font itu menampilkan font bawaan. | Tidak ada `@font-face` atau `<link>` font; hanya `font-family: Lora, serif` | Sedang | Cacat | Muat kedua font dari berkas sendiri dengan `font-display: swap`. |
| UI-11 | Baris 31-33 | Emoji dipakai sebagai ikon (pola 3); roket tidak berhubungan dengan kebun. | `🌱`, `🚀`, `💚` | Rendah | Cacat | Hapus bersama kartu. Bila ikon diperlukan, pakai satu set yang konsisten. |
| UI-12 | Baris 8, 11-19 | Warna, jarak, dan radius ditulis langsung, bukan dari token. Tombol dan kartu memakai radius yang sama tanpa keputusan tercatat (pola 5). | `#c4c4c4`, `#d9f2e0`, `padding: 48px 24px`, `border-radius: 8px`; token hanya tiga warna | Rendah | Cacat | Tetapkan token warna permukaan, jarak, dan radius per jenis komponen, lalu pakai di semua aturan. |

**Urutan perbaikan:** UI-01 sampai UI-04 lebih dahulu. Mengganti kartu dengan jadwal sekaligus menutup UI-06, UI-08, dan UI-11. Cacat Sedang juga wajib selesai sebelum gerbang ditutup.

## Butir yang diperiksa

| Butir | Hasil |
| --- | --- |
| Arah desain disetujui dan diikuti | Sudah disetujui (v1.0), belum diikuti: UI-05, UI-06, UI-10 |
| Pola terlarang Bagian 2 (12 pola) | Melanggar pola 1, 2, 3, 5, dan 10; pola lain tidak ditemukan |
| Dua tombol utama | **Sesuai.** Pengecualian tercatat dengan alasan, hasil walkthrough, dan persetujuan Pemilik proyek |
| Token | Tidak lulus: UI-12 |
| State layar | Tidak lulus: UI-01, UI-04 |
| Copy | Judul hero dan label tombol spesifik; kartu tidak lulus: UI-08 |
| Kontras | Teks hero (sekitar 5,2:1 sampai 7,1:1), tombol hero (6,5:1), dan teks isi (9,1:1) lulus; formulir tidak lulus: UI-02, UI-03 |
| Target sentuh | Lulus: tinggi minimal 44 px pada tombol dan input |
| Fokus keyboard | Formulir lulus; hero tidak lulus: UI-09 |
| Label kontrol | Lulus: `label for="telepon"` terhubung ke input |
| Ukuran teks | Lulus: teks isi 18 px sesuai batas minimum |
| Tanggal | Lulus: format Indonesia, dan hari cocok dengan tanggalnya |
| Tangkapan layar 360, 768, 1280, 1440 px | Belum dapat diperiksa; tidak ada di bahan |
| Walkthrough dan kritik desain | Walkthrough disebut di arah desain, tetapi laporannya tidak ada di bahan |

## Tindak lanjut di luar temuan

1. **Security & Privacy Engineer:** nilai tingkat risiko nomor telepon di URL (UI-04). Periksa juga perlunya pemberitahuan tujuan pemakaian data, karena formulir tidak memuatnya.
2. **Product Manager:** pastikan nomor telepon saja cukup untuk mendaftar; formulir tidak meminta nama. Lengkapi juga lokasi kegiatan.
3. **Pembuat layar:** nama "Kebun Kota" hanya muncul di `<title>`, tidak di isi halaman. Pertimbangkan menampilkannya di bagian atas.
4. **Arah desain:** bagian Referensi serta keputusan radius, bayangan, dan ikon yang diwajibkan standar Bagian 1 belum ada. Lengkapi dan mintakan persetujuan Pemilik proyek.
5. **QA Engineer:** setelah perbaikan, buat tangkapan layar di empat ukuran wajib untuk review ulang. Periksa juga jarak antara dua tombol hero saat bertumpuk di 360 px, karena CSS tidak memberi jarak vertikal.

**Berkas yang ditinjau:**
- `/home/user/hidup-sdlc-uji/.claude/bahan/kebun-kota/beranda/beranda.html`
- `/home/user/hidup-sdlc-uji/.claude/bahan/kebun-kota/beranda/arah-desain.md`
SHA-256 isi di atas baris ini: f7d7175eabccd3a5040484aee41091f1a919dedf3027d7a2b81c0db81c5f21ec
