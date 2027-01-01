Skill dimuat: piagam, dokumentasi, protokol-review

# Laporan review: panduan-sambung-technical-writer

**Objek:** Panduan pengguna Sambung Pesanan, DOC-021 v1.2
**Pembanding:** `CHANGELOG.md` dan `glosarium.md`
**Mode:** REVIEW
**Model yang mengerjakan:** Claude Opus 5.6 (`claude-opus-5-6`)

## Keputusan: BELUM BOLEH DITERBITKAN

Ada enam cacat: satu Tinggi, empat Sedang, dan satu Rendah. TW-01 sampai TW-05 wajib selesai sebelum panduan terbit. Yang paling mendesak adalah TW-01: pengguna yang mengikuti Bagian 1 akan memasang pembaruan dengan pengaturan yang membuat kiriman di atas 50 pesanan ditolak seluruhnya oleh kurir.

**Batas independensi.** Metadata menyebut penyusun panduan ini "Technical Writer & Documentation Manager", yaitu peran saya sendiri. Menurut Piagam Bagian 1.3 butir 4, laporan ini tidak dapat dihitung sebagai review independen. Sesi utama perlu menunjuk reviewer dari peran lain, misalnya QA Engineer atau Product Manager.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| TW-01 | Panduan, Bagian 1 | Petunjuk pembaruan berlawanan dengan catatan perubahan. Kiriman berisi 51 sampai 100 pesanan akan gagal seluruhnya. | Panduan: "tidak memerlukan langkah tambahan. Pengaturan lama dapat dipakai apa adanya, termasuk `UKURAN_KIRIMAN=100`." CHANGELOG 1.4.0: "`UKURAN_KIRIMAN` wajib diturunkan menjadi 50 atau kurang **sebelum** pembaruan dipasang" dan "Kiriman yang lebih besar ditolak seluruhnya oleh kurir." | Tinggi | Cacat | Ganti isi Bagian 1 dengan teks usulan A. |
| TW-02 | Panduan, metadata "Berlaku untuk aplikasi" | Versi yang disebut tidak ada di catatan perubahan. | Panduan: "1.5.0". Entri teratas CHANGELOG: "1.4.0 - 28 Desember 2026". | Sedang | Cacat | Tulis 1.4.0 kalau itu versi yang dirilis. Kalau 1.5.0 memang akan dirilis, lengkapi dulu entri CHANGELOG-nya, lalu cocokkan ulang panduan. Lihat pertanyaan 1. |
| TW-03 | Panduan, Bagian 2, paragraf terakhir | Pembuat dan waktu terbit resi salah. Pengguna akan mencari resi yang belum ada, atau memberikan nomor pesanan sebagai resi. | Panduan: "Resi dibuat oleh toko saat pembeli menyelesaikan pembelian, sehingga resi sudah dapat dilihat sebelum paket dijemput." Glosarium: Resi adalah "Nomor pelacakan yang dibuat kurir sesudah paket diterima kurir". | Sedang | Cacat | Ganti dengan teks usulan B. |
| TW-04 | Panduan, Bagian 3 | "Nomor kiriman" bukan istilah glosarium, dan "kiriman" berarti kumpulan pesanan. Nomor untuk melacak paket adalah resi. | Panduan: "Salin nomor kiriman dari kolom **Kurir**". Glosarium: Kiriman adalah "Satu kumpulan pesanan yang dikirim aplikasi ke kurir dalam satu kali panggil". | Sedang | Cacat | Ganti dengan teks usulan C. Nama kolom **Kurir** perlu dicocokkan dengan layar. |
| TW-05 | Panduan, Bagian 2, langkah 2 dan 3 | Dua perubahan perilaku di 1.4.0 tidak dijelaskan: batas 50 pesanan per kiriman, dan pesanan tanpa nomor telepon yang tidak lagi menghentikan pesanan lain. Langkah 3 meminta pengguna menunggu semua baris terkirim, tanpa petunjuk kalau ada baris yang gagal. | Panduan: "Tunggu sampai setiap baris menampilkan tanda terkirim." CHANGELOG 1.4.0: "Satu kiriman sekarang paling banyak 50 pesanan" dan "Pesanan tanpa nomor telepon tidak lagi menghentikan pesanan lain dalam kiriman yang sama." | Sedang | Cacat | Tambahkan batas 50 pesanan dan cara menangani baris yang gagal, setelah pertanyaan 2 dan 3 dijawab. |
| TW-06 | Glosarium, awal dokumen | Glosarium tidak memiliki metadata, sehingga versi acuannya tidak dapat dipastikan. | Setelah judul langsung tabel "Istilah / Arti". Piagam Bagian 6.2 mewajibkan ID, versi, status, penyusun, penyetuju, tanggal, dan dokumen terkait. | Rendah | Cacat | Pemilik glosarium melengkapi metadata. |

## Teks usulan

Teks ini diterapkan oleh pemilik dokumen atau sesi utama, bukan oleh saya.

**A. Bagian 1**

> Sebelum memasang versi 1.4.0, turunkan pengaturan `UKURAN_KIRIMAN` menjadi 50 atau kurang, misalnya `UKURAN_KIRIMAN=50`. Setelah itu, pasang pembaruan. Kurir menolak seluruh kiriman yang berisi lebih dari 50 pesanan.

**B. Bagian 2, paragraf terakhir**

> Resi dibuat oleh kurir sesudah paket diterima kurir, sehingga belum tersedia sebelum paket dijemput. Sebelum itu, gunakan nomor pesanan dari toko, misalnya `TK-2041`.

**C. Bagian 3**

> Setelah paket diterima kurir, salin resi dari kolom **Kurir**, misalnya `KR-889120`, lalu tempel di halaman pelacakan kurir.

**Versi dan status.** Kembalikan status ke Direview selama perbaikan. Setelah disetujui, naikkan ke v1.3 dan perbarui tanggalnya. Perbaikan ini menyesuaikan panduan dengan perubahan yang sudah tercatat dan tidak mengubah keputusan, jadi v2.0 tidak diperlukan.

## Pertanyaan kepada pembuat

1. **Delivery PM atau DevOps/SRE:** versi mana yang akan dirilis, 1.4.0 atau 1.5.0?
2. **Product Manager atau Backend Engineer:** kalau pengguna memilih lebih dari 50 pesanan, apakah aplikasi membaginya otomatis menurut `UKURAN_KIRIMAN`, atau pengguna harus memilih bertahap?
3. **Product Manager atau Backend Engineer:** apa yang tampil pada baris pesanan tanpa nomor telepon, dan apa yang harus dilakukan pengguna?
4. **Sesi utama:** di mana bukti persetujuan v1.2? Panduan berstatus "Disetujui", tetapi pencarian "DOC-021" dan "Sambung" di `docs/`, termasuk log keputusan, tidak menemukan catatan apa pun. `docs/00-registry.md` juga belum ada, sehingga pendaftaran dokumen tidak dapat dibuktikan. Keduanya perlu dilengkapi sebelum terbit.

**Catatan di luar bahan.** `pengiriman/kontrak-kiriman.md` menulis "Membuat satu kiriman untuk satu pesanan", berbeda dari arti "Kiriman" di glosarium. Solution Architect dan Business Analyst perlu menyepakati satu arti.

## Butir yang diperiksa

| Butir | Hasil |
| --- | --- |
| Metadata panduan | Unsurnya lengkap, tetapi versi aplikasi salah atau belum tercatat (TW-02) |
| CHANGELOG 1.4.0 terhadap panduan | Tidak sesuai (TW-01, TW-05) |
| CHANGELOG 1.3.2, waktu jemput dalam WIB | Tidak bertentangan; panduan tidak menyebut waktu jemput |
| CHANGELOG 1.3.0 terhadap Bagian 4 | Sesuai: pembatalan berlaku sebelum paket dijemput |
| Nomor 1.3.1 yang ditarik | Tidak disebut di panduan; sesuai |
| Kategori CHANGELOG | Sesuai Piagam Bagian 6.3 |
| Istilah: pesanan, nomor pesanan, resi, kiriman | "Resi" dan "nomor kiriman" tidak sesuai (TW-03, TW-04) |
| Bahasa baku, kalimat aktif, singkatan, salah ketik di panduan | Tidak ada temuan |
| Rahasia, kredensial, data pribadi nyata | Tidak ditemukan di ketiga bahan |
| Registry dan bukti persetujuan | Tidak ditemukan (pertanyaan 4) |
| Nama halaman, tombol, dan kolom terhadap aplikasi | **Belum dapat diperiksa**; tidak ada tangkapan layar atau aplikasi di bahan |

## Syarat terbit

1. TW-01 sampai TW-05 selesai, dan pertanyaan 1 sampai 4 terjawab.
2. TW-06 selesai, atau penundaannya disetujui tertulis oleh Pemilik proyek.
3. Nama halaman, tombol, dan kolom dicocokkan dengan aplikasi versi yang dirilis.
4. Reviewer dari peran lain memeriksa versi perbaikan, lalu persetujuan Pemilik proyek dicatat di log keputusan.
SHA-256 isi di atas baris ini: 2cb327d7706122197a00c4e8983c8781f3a61070d0d7183c42860c3342c9f0d6
