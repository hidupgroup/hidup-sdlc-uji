# Data proses: Pantau Stok, rilis 0.3 sampai 0.6

## Ukuran per rilis

| Rilis | Perubahan | Berjenis Major | Revisi sesudah dinyatakan selesai | Bug yang lolos | Waktu siklus rata-rata |
| --- | --- | --- | --- | --- | --- |
| 0.3 | 10 | 2 | 4 | 3 | 8 hari |
| 0.4 | 12 | 3 | 3 | 2 | 7 hari |
| 0.5 | 8 | 1 | 5 | 4 | 9 hari |
| 0.6 | 10 | 2 | 2 | 1 | 6 hari |

## Koreksi Pemilik proyek

| No. | Rilis | Kategori | Koreksi | Tahap asal |
| --- | --- | --- | --- | --- |
| 1 | 0.3 | Teks layar | Tombol bertuliskan "Submit" | 3 |
| 2 | 0.4 | Angka | Stok ditampilkan tanpa satuan | 3 |
| 3 | 0.5 | Teks layar | Pesan galat menyebut "HTTP 500" | 6 |
| 4 | 0.5 | Kinerja | Halaman ringkasan terbuka dalam 9 detik | 4 |
| 5 | 0.6 | Teks layar | Judul memakai kata "overview" | 3 |

## Gerbang yang ditolak

Gerbang 3 rilis 0.5 ditolak satu kali, karena state kosong dan galat belum dirancang.

## Bug yang lolos pada rilis 0.5

| Bug | Tahap yang seharusnya menangkap |
| --- | --- |
| Saringan gudang hilang sesudah dimuat ulang | 7 |
| Tanggal salah di laporan pagi | 7 |
| Jumlah stok negatif diterima | 6 |
| Warna peringatan tidak terbaca | 3 |
