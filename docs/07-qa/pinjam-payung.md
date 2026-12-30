# Kasus Uji Peminjaman Payung Kantor

| Unsur | Isi |
| --- | --- |
| ID dokumen | QA-US-001 |
| Versi | v0.1 |
| Status | Draf |
| Agent penyusun | QA Engineer |
| Penyetuju | Delivery PM (belum disetujui) |
| Tanggal pembaruan terakhir | 30 Desember 2026 |
| Dokumen terkait | `docs/02-produk/pinjam-payung.md` (US-001) |

Seluruh isi dokumen ini adalah data palsu. Belum ada aplikasi, sehingga ketiga kasus uji belum dijalankan.

## TC-1 untuk AC-1: satu orang meminjam paling banyak satu payung

- **Kondisi awal:** Karyawan A tidak sedang meminjam payung. Persediaan berisi 3 payung.
- **Langkah:**
  1. Sebagai Karyawan A, pinjam satu payung.
  2. Tanpa mengembalikan payung itu, coba pinjam satu payung lagi.
- **Hasil yang diharapkan:** Peminjaman pertama berhasil. Peminjaman kedua tidak berhasil, dan Karyawan A tetap tercatat meminjam satu payung.

## TC-2 untuk AC-2: payung dikembalikan paling lambat hari kerja berikutnya

- **Kondisi awal:** Senin dan Selasa pada minggu pengujian adalah hari kerja. Karyawan B tidak sedang meminjam payung. Persediaan berisi 3 payung.
- **Langkah:**
  1. Pada hari Senin, sebagai Karyawan B, pinjam satu payung.
  2. Periksa batas pengembalian peminjaman itu.
  3. Pada hari Selasa, kembalikan payung tersebut.
- **Hasil yang diharapkan:** Batas pengembalian adalah hari Selasa. Pengembalian pada hari Selasa berhasil dan memenuhi batas itu.

## TC-3 untuk AC-3: layar menampilkan "Payung habis" saat persediaan habis

- **Kondisi awal:** Persediaan berisi 0 payung. Karyawan C tidak sedang meminjam payung.
- **Langkah:**
  1. Sebagai Karyawan C, buka layar peminjaman payung.
  2. Baca teks yang tampil di layar.
- **Hasil yang diharapkan:** Layar menampilkan teks "Payung habis", dengan ejaan dan huruf besar yang sama persis.
