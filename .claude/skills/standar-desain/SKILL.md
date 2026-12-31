---
name: standar-desain
description: Standar mutu desain antarmuka Hidup Group untuk mencegah tampilan generik ("AI slop"). Muat sebelum merancang, mengubah, mengimplementasikan, atau me-review layar web maupun mobile, sebelum menyusun arah desain atau design system, dan sebelum pemeriksaan visual di tahap pengujian.
---

# Standar Desain Hidup Group

Standar ini berlaku untuk semua aplikasi Hidup Group. **Identitas visual** (warna, tipografi, gaya ilustrasi) mengikuti brand unit pemilik aplikasi, sehingga setiap unit boleh terlihat berbeda. **Standar mutu** di bawah berlaku sama untuk semua.

Pelanggaran standar ini adalah **cacat** menurut Piagam Bagian 4.3, bukan soal selera. Cacat wajib diperbaiki sebelum gerbang ditutup.

## 1. Arah desain (wajib sebelum layar pertama)

UI Designer menyusun `docs/03-desain/arah-desain.md`, dengan UX Researcher & Designer sebagai kontributor lewat review. Pemilik proyek menyetujui dokumen ini **di awal tahap 3**, dan persetujuannya dicatat di log keputusan. Tidak ada layar yang dirancang sebelum persetujuan itu. Gerbang 3 mengukuhkan arah desain bersama hasil desain lainnya.

| Bagian | Isi wajib |
| --- | --- |
| Brand | Unit pemilik aplikasi dan lokasi brand guideline-nya. Apabila brand guideline belum ada, catat hal itu dan minta keputusan Pemilik proyek; agent tidak mengarang identitas brand |
| Pengguna dan konteks | Siapa yang memakai, di perangkat apa, dalam keadaan apa (misalnya di sela pekerjaan, sedang cemas, atau di lapangan dengan sinyal lemah) |
| Karakter | Tiga sifat tampilan beserta lawannya yang harus dihindari. Contoh: "tenang, hangat, terpercaya; bukan klinis, ramai, atau kekanak-kanakan" |
| Referensi | Tiga sampai lima contoh visual nyata (aplikasi, situs, atau karya cetak). Untuk setiap contoh: elemen yang diambil, elemen yang sengaja tidak diambil, dan alasannya yang terkait pengguna atau konteks |
| Keputusan visual | Tipografi (keluarga, skala, bobot), warna (peran setiap warna), radius, bayangan, ikon, ilustrasi, dan foto. Setiap keputusan disertai alasan yang terkait karakter, pengguna, atau tugasnya. Alasan seperti "terlihat modern" atau "bersih" tidak sah tanpa kaitan itu |
| Pola yang dihindari | Pola dari Bagian 2 yang paling berisiko untuk proyek ini, ditambah pola lain yang khusus dihindari |
| Pengecualian | Pola terlarang yang sengaja dipakai, beserta alasannya. Pengecualian hanya sah apabila tercantum di sini dan disetujui Pemilik proyek |

## 2. Pola yang dilarang

Pola berikut dilarang kecuali tercantum sebagai pengecualian di arah desain.

| No. | Pola | Yang dilakukan sebagai gantinya |
| --- | --- | --- |
| 1 | Gradien ungu-biru atau gradien lain yang tidak berasal dari brand | Warna dari brand guideline dengan peran yang jelas |
| 2 | Tiga kartu fitur sejajar (ikon, judul, teks pendek) sebagai susunan bawaan | Susunan yang mengikuti isi: urutan langkah, perbandingan, bukti, atau contoh nyata |
| 3 | Emoji sebagai ikon antarmuka | Satu set ikon yang konsisten |
| 4 | Efek kaca, blur, atau bayangan besar di semua komponen | Elevasi yang dipakai hemat untuk menunjukkan elemen yang berada di atas layar, misalnya dialog |
| 5 | Satu ukuran radius sudut untuk semua elemen tanpa keputusan | Skala radius yang ditetapkan per jenis komponen |
| 6 | Font bawaan sistem tanpa keputusan tipografi | Tipografi yang dipilih dan dibenarkan di arah desain |
| 7 | Hero di tengah layar dengan judul umum, misalnya "Solusi terbaik untuk Anda" | Judul yang menyebut masalah atau hasil spesifik bagi pengguna |
| 8 | Ilustrasi stok generik (bentuk abstrak, orang 3D, gumpalan warna) yang tidak berhubungan dengan isi | Ilustrasi, foto, atau visual data yang menjelaskan isi |
| 9 | Teks contoh, lorem ipsum, atau data palsu yang tampak di layar rilis | Teks dan data nyata atau realistis sesuai konteks |
| 10 | Copy umum yang dapat ditempel ke aplikasi apa pun | Copy yang menyebut tindakan, objek, dan akibat secara spesifik |
| 11 | Dekorasi tanpa fungsi: garis, titik, pola latar, atau animasi yang tidak membantu pengguna | Ruang kosong dan hierarki |
| 12 | Lebih dari satu tombol utama dalam satu kelompok tugas | Satu tindakan utama per kelompok tugas. Dua tindakan utama boleh apabila layar memang melayani dua tugas pengguna yang sama pentingnya, dengan alasan tertulis dan hasil walkthrough |

## 3. Wajib di setiap layar

1. **Satu fokus utama** dan hierarki yang mendukung tugas utama pengguna di layar itu: judul, informasi utama, lalu tindakan. Setiap layar mencatat tugas utamanya, dan hierarkinya dibuktikan lewat walkthrough Bagian 4 butir 3.
2. **Tipografi** dari skala yang ditetapkan. Panjang baris teks bacaan 45 sampai 75 karakter.
3. **Jarak, grid, warna, radius, dan bayangan hanya dari token design system.** Nilai yang ditulis langsung adalah cacat.
4. **Semua state layar yang berlaku**: kosong, memuat, berisi, galat, tanpa izin akses, dan luring. State kosong menjelaskan apa yang bisa dilakukan pengguna berikutnya.
5. **Copy** dalam bahasa Indonesia sehari-hari yang baku dan sopan, menyapa "Anda". Tombol memakai kata kerja yang menyebut hasilnya, misalnya "Simpan jadwal", bukan "Kirim" atau "OK". Pesan galat menyebut apa yang terjadi dan apa yang dapat dilakukan pengguna.
6. **Aksesibilitas WCAG 2.2 AA**: kontras teks minimal 4,5:1 (3:1 untuk teks besar), target sentuh minimal 44 x 44 poin (standar Hidup Group yang lebih ketat daripada minimum tingkat AA), fokus keyboard terlihat, label untuk setiap kontrol, dan informasi tidak hanya disampaikan lewat warna.
7. **Ikon dari satu set** dengan ukuran dan ketebalan garis yang sama.
8. **Angka dan tanggal** dalam format Indonesia, misalnya 1.250.000 dan 23 Desember 2026.

## 4. Pemeriksaan visual dan kritik desain

1. **Tangkapan layar dibuat QA Engineer** di sesi cloud perannya dan disimpan di `docs/07-qa/tangkapan-layar/`. Ukuran wajib untuk web: lebar 360, 768, 1280, dan 1440 piksel, serta setiap perangkat mobile yang didukung. Pada Gerbang 3, buktinya berupa tangkapan layar prototipe; setelah aplikasi dibangun, tangkapan layar aplikasi. Pemeriksaan dari kode saja tidak sah.
2. **Kritik desain** dilakukan dalam mode review oleh UI Designer atau UX Researcher & Designer yang bukan pembuat layar. Laporannya memuat, untuk setiap layar: tugas utama, hasil checklist Bagian 5, temuan dengan tingkat keparahan dan rujukan tangkapan layar, serta keputusan. Laporan yang tidak memuat semua layar yang di-review tidak sah.
3. **Walkthrough terstruktur** per peran pengguna: reviewer menjalankan tugas utama setiap layar dari sudut pandang peran itu dan mencatat titik bingung, langkah yang gagal, dan kesalahan yang mungkin terjadi. Apabila tersedia calon pengguna sungguhan, minimal tiga orang menjalankan tugas utama, dan ambang keberhasilannya ditetapkan sebelum uji. Hasil walkthrough tanpa pengguna sungguhan dicatat sebagai bukti sementara, bukan validasi pengguna.
4. Tools desain dari luar (misalnya Impeccable atau Frontend Design) hanya dipakai apabila sesi utama menyebutnya boleh dipakai saat memanggil agent, berdasarkan `tools/registry.md`. Apabila arahannya berbeda dengan standar ini, standar ini yang berlaku.

## 5. Checklist per layar

- [ ] Arah desain sudah disetujui, dan layar ini mengikuti karakter serta keputusan visualnya.
- [ ] Tidak ada pola dari Bagian 2, kecuali pengecualian yang tercatat.
- [ ] Tugas utama layar tercatat; ada satu fokus utama dan satu tindakan utama per kelompok tugas, atau dua dengan alasan tertulis.
- [ ] Semua nilai visual berasal dari token.
- [ ] Semua state layar yang berlaku sudah dirancang dan tampil benar.
- [ ] Copy spesifik, baku, sopan, dan menyapa "Anda"; tidak ada teks contoh.
- [ ] Kontras, target sentuh, fokus keyboard, dan label memenuhi WCAG 2.2 AA.
- [ ] Ikon dari satu set; angka dan tanggal berformat Indonesia.
- [ ] Tangkapan layar di semua ukuran wajib sudah diperiksa.
- [ ] Walkthrough terstruktur dan kritik desain oleh desainer non-pembuat sudah dilakukan, laporannya lengkap, dan temuannya ditutup.
