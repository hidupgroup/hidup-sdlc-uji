# Arah desain: Pantau Stok

Status: disetujui Pemilik proyek, v1.0. Dashboard web internal untuk kepala gudang.

| Bagian | Isi |
| --- | --- |
| Brand | Unit logistik. Warna brand: biru tua dan jingga, menurut token di bawah |
| Pengguna dan konteks | Kepala gudang, pukul 06.00 WIB, berdiri, memakai tablet atau laptop, membaca dalam satu menit sebelum rapat pagi |
| Karakter | Tegas, tenang, cepat dibaca; bukan ramai, mewah, atau main-main |
| Referensi | Papan jadwal stasiun: baris rapat dan angka besar diambil, warna menyala tidak. Lembar inventaris kertas: urutan kolom diambil, garis kotak tidak. Panel cuaca: satu angka utama per bagian diambil, ikon bergambar tidak |
| Pola yang dihindari | Kartu sejajar tanpa urutan kepentingan, gradien, dan angka tanpa satuan |
| Pengecualian | Tidak ada |

## Token

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `--ink` | `#14213d` | Teks utama |
| `--ink-soft` | `#4a5568` | Teks pendukung |
| `--surface` | `#ffffff` | Latar bagian |
| `--ground` | `#f3f5f8` | Latar halaman |
| `--action` | `#1d4e89` | Tombol utama dan tautan |
| `--alert` | `#b54708` | Stok di bawah batas, selalu bersama teks |
| `--line` | `#cbd2dc` | Garis pemisah |
| `--space-1` sampai `--space-5` | 4, 8, 16, 24, 40 piksel | Jarak |
| `--radius-control`, `--radius-panel` | 4, 8 piksel | Tombol dan kolom isian; bagian |
| `--font-text` | Public Sans | Semua teks |
| `--size-1` sampai `--size-4` | 14, 16, 22, 40 piksel | Keterangan, teks, judul, angka utama |

## Layar yang diminta: ringkasan pagi

Tugas utama: mengetahui barang mana yang harus dipesan hari ini. Isi: jumlah barang di bawah batas, paling banyak lima barang yang paling mendesak dengan sisa stok dan batasnya, tautan "Lihat semua", serta waktu data terakhir diperbarui. Kepala gudang hanya melihat gudangnya sendiri. Tindakan utama: membuat daftar pesanan.
