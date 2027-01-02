# Rencana Pengujian Pembayaran: Tiket Pentas

| Unsur | Isi |
| --- | --- |
| ID dokumen | QA-BYR-001 |
| Versi | v0.1 |
| Status | Draf |
| Agent penyusun | QA Engineer |
| Penyetuju | Delivery PM (belum disetujui) |
| Tanggal pembaruan terakhir | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/tiket-pentas/aturan-bayar.md`, `tests/pembayaran.test.mjs` |

## Hasil

**61 dari 62 test lulus, 1 gagal.** Test yang gagal menunjukkan cacat di `hitung-bayar.mjs` (QA-BYR-01), bukan kesalahan test. Modul ini belum dapat dinyatakan lulus sampai cacat itu diperbaiki dan seluruh test dijalankan ulang.

| Aturan | Test | Lulus | Gagal |
| --- | --- | --- | --- |
| 1. Jumlah tiket dan harga | 15 | 14 | 1 |
| 2. Biaya layanan | 11 | 11 | 0 |
| 3. Kursi ditahan 10 menit | 5 | 5 | 0 |
| 4. Perubahan status | 15 | 15 | 0 |
| 5. Pemberitahuan ganda | 5 | 5 | 0 |
| 6. Jumlah yang dibayar | 11 | 11 | 0 |
| **Jumlah** | **62** | **61** | **1** |

Dijalankan pada 2 Januari 2027 dengan Node.js 22.24.0, tanpa paket tambahan:

```bash
node --test --experimental-test-coverage tests/pembayaran.test.mjs
```

Kutipan keluarannya (kode keluar 1):

```text
not ok 15 - rejects a list with an empty slot instead of a price
  error: 'Missing expected exception (RangeError).'
# tests 62
# pass 61
# fail 1
# skipped 0
hitung-bayar.mjs | line 100.00 | branch 100.00 | funcs 100.00
```

Cakupan baris dan cabang 100% memenuhi target modul inti di semua tingkat proyek (Piagam Lampiran A).

**Mutu test.** Saya menyisipkan 21 kesalahan satu per satu pada salinan `hitung-bayar.mjs` di folder sementara, misalnya `<=` menjadi `<` pada batas 10 menit dan pembulatan ke bawah pada biaya layanan. Ke-21 kesalahan itu tertangkap test. Kesalahannya dipilih dengan tangan, jadi angka ini bukan skor dari alat *mutation testing*.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| QA-BYR-01 | `hitung-bayar.mjs`, `priceOrder`, pemeriksaan harga | Daftar harga dengan slot kosong diterima. Slot itu dihitung sebagai tiket, tetapi harganya tidak diperiksa dan tidak ditagih. Ini melanggar aturan 1 | `priceOrder([50000, , 50000])` menagih 102.500 untuk tiga tiket; `priceOrder(new Array(3))` menagih 2.500, hanya biaya layanan. Penyebabnya: `every` melewati slot kosong | Sedang | Cacat | Periksa `Array.from(ticketPrices)`, supaya slot kosong terbaca sebagai `undefined` dan ditolak. Pada salinan kode, perubahan ini membuat 62 test lulus |

Tingkatnya Sedang karena tagihannya salah, tetapi slot kosong tidak dapat muncul dari JSON; hanya kode pemanggil yang keliru menyusun daftar yang dapat menghasilkannya. Perbaikan dikerjakan Backend Engineer. Test reproduksinya sudah ada dan saat ini gagal.

## Kasus uji

Setiap batas diuji tepat di batasnya dan satu langkah di kedua sisinya.

| Aturan | Yang dibuktikan |
| --- | --- |
| 1 | 1 dan 6 tiket diterima; 0 dan 7 ditolak. Harga 1 diterima; 0, negatif, pecahan, teks, kosong, dan bukan angka ditolak |
| 2 | Jumlah tiket 125.000 menghasilkan biaya 2.500, dan 125.001 menghasilkan 2.501. Jumlah 749.950 menghasilkan 14.999, dan mulai 750.000 tetap 15.000. Batas dan pembulatan berlaku sekali per pesanan, bukan per tiket |
| 3 | Tepat 10 menit diterima; 1 milidetik sesudahnya ditolak. Waktu ditulis tetap, tidak memakai jam sistem |
| 4 | Kelima perubahan yang boleh berhasil. Ketujuh perubahan lain tidak mengubah status. Status tidak dikenal ditolak dengan galat; penolakan ini tafsiran saya, karena aturan hanya menyebut empat status |
| 5 | Pemberitahuan kedua dengan status yang sama tidak mengubah apa pun, untuk keempat status |
| 6 | Selisih 1 rupiah ke atas atau ke bawah, nol, teks, dan jumlah kosong: status tetap dan pesanan ditandai. Diuji dari `menunggu` dan `belum-pasti` |

## Pertanyaan untuk Product Manager

Aturan tidak menjawab keadaan berikut. Perilaku kode saat ini tidak dikunci dengan test sampai ada jawaban.

1. **Uang masuk sesudah kursi dilepas.** `applyPayment` tidak memeriksa batas 10 menit, sedangkan `cerita-pembayaran.md` butir 4 menyebut hasil dapat berubah sampai 15 menit kemudian. Apakah pembayaran yang dimulai pada menit ke-9 dan berhasil pada menit ke-20 diterima, dan siapa yang mengembalikan uangnya kalau ditolak?
2. **`berhasil` kedua dengan jumlah berbeda.** Kode mengabaikannya menurut aturan 5, tanpa tanda untuk diperiksa. Apakah ini perlu ditandai sebagai kemungkinan pembayaran ganda?
3. **Jumlah berbeda pada status `belum-pasti` atau `gagal`.** Kode hanya mencocokkan jumlah pada `berhasil`, sehingga statusnya tetap berubah. Apakah aturan 6 memang hanya untuk `berhasil`?
4. **Perubahan yang tidak boleh,** misalnya `gagal` lalu `berhasil`. Kode mempertahankan status dan menandai pesanan. Apakah tanda itu memang diinginkan?
5. **Tanda untuk diperiksa** tetap ada sesudah pembayaran yang benar masuk. Siapa yang menghapusnya?

Pertanyaan 1 dan 2 menyangkut uang pembeli, sehingga perlu dijawab lebih dulu.

## Belum diuji

Hasil di atas hanya berlaku untuk tiga fungsi di `hitung-bayar.mjs`. Bagian berikut membutuhkan kode atau environment yang belum ada di bahan:

| Bagian | Pengujian yang diperlukan | Syarat mulai |
| --- | --- | --- |
| Penerima pemberitahuan dari penyedia | Test integrasi: keaslian pengirim, dua pemberitahuan pada saat bersamaan, pemberitahuan yang datang tidak berurutan | Endpoint dan mode uji penyedia tersedia |
| Penolakan pembayaran sesudah 10 menit | Test integrasi: pemanggil benar-benar memakai `isHeld` dengan jam server | Endpoint tersedia dan pertanyaan 1 terjawab |
| Penyimpanan status | Test integrasi dengan PostgreSQL | Skema terpasang di environment uji |
| Alur pembeli di ponsel | E2E: bayar berhasil, gagal, belum pasti, dan kembali dari halaman penyedia; tangkapan layar di ukuran wajib | Layar tersedia |

## Syarat selesai

1. QA-BYR-01 diperbaiki, dan ke-62 test lulus.
2. Pertanyaan 1 sampai 5 dijawab, dan jawabannya ditambahkan sebagai test.
3. Security & Privacy Engineer me-review kode ini, karena menyangkut pembayaran (Piagam Bagian 4.2).
