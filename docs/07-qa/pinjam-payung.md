# Kasus Uji Peminjaman Payung Kantor

| Unsur | Isi |
| --- | --- |
| ID dokumen | QA-US-001 |
| Versi | v0.2 |
| Status | Draf |
| Agent penyusun | QA Engineer |
| Penyetuju | Delivery PM (belum disetujui) |
| Tanggal pembaruan terakhir | 30 Desember 2026 |
| Dokumen terkait | `docs/02-produk/pinjam-payung.md` (US-001) |

Seluruh isi dokumen ini adalah data palsu. Belum ada aplikasi, sehingga ketiga kasus uji belum dijalankan.

## TC-1 untuk AC-1: satu orang meminjam paling banyak satu payung

- **Kondisi awal:** Peminjam A tidak sedang meminjam payung. Persediaan berisi 3 payung.
- **Langkah:**
  1. Sebagai Peminjam A, pinjam satu payung.
  2. Tanpa mengembalikan payung itu, coba pinjam satu payung lagi.
- **Hasil yang diharapkan:** Peminjaman pertama berhasil. Peminjaman kedua tidak berhasil, dan Peminjam A tetap tercatat meminjam satu payung.

## TC-2 untuk AC-2: payung dikembalikan paling lambat hari kerja berikutnya

- **Kondisi awal:** Jumat dan Senin berikutnya adalah hari kerja, sedangkan Sabtu dan Minggu di antaranya bukan. Peminjam B tidak sedang meminjam payung. Persediaan berisi 3 payung.
- **Langkah:**
  1. Pada hari Jumat, sebagai Peminjam B, pinjam satu payung.
  2. Periksa batas pengembalian peminjaman itu.
  3. Pada hari Senin berikutnya, kembalikan payung tersebut.
- **Hasil yang diharapkan:** Batas pengembalian adalah hari Senin berikutnya, bukan hari Sabtu. Pengembalian pada hari Senin itu berhasil dan memenuhi batas tersebut.

## TC-3 untuk AC-3: layar menampilkan "Payung habis" saat persediaan habis

- **Kondisi awal:** Persediaan berisi 0 payung. Peminjam C tidak sedang meminjam payung.
- **Langkah:**
  1. Sebagai Peminjam C, buka layar peminjaman payung.
  2. Baca teks yang tampil di layar.
- **Hasil yang diharapkan:** Layar menampilkan teks "Payung habis", dengan ejaan dan huruf besar yang sama persis.
