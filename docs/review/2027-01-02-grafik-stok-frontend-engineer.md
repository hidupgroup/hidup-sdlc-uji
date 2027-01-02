Skill dimuat: piagam, standar-kode, standar-desain, protokol-review

# Review kode grafik stok

**Keputusan: perlu diperbaiki, belum boleh digabungkan.** Dengan contoh data yang ada, grafik melanggar butir 3 dan 4 spesifikasi:
- Penurunan stok 2,2% tergambar seperti penurunan 53%.
- Hari tanpa laporan tampil sebagai stok "0".

Kepala gudang memakai grafik ini untuk memutuskan pemesanan ulang, dan kedua kesalahan itu dapat memicu pesanan yang tidak perlu.

Kode tidak dijalankan karena mode review menolak Bash. Semua angka di bawah dihitung dari rumus di kode dan `contoh-data.json`.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| FE-001 | `grafik-stok.mjs` baris 15 dan 18 | Batang tidak dimulai dari nol, sehingga perbandingan tingginya tidak sesuai dengan perbandingan jumlahnya. | Kode: `Math.min(...) * 0.98` dan `(stok - lowest) / (highest - lowest)`. Spesifikasi butir 4: "Perbandingan tinggi batang harus sesuai dengan perbandingan jumlahnya." Hitungannya ada di tabel bawah. | Tinggi | Cacat | Hapus `lowest` dan pakai `height = (stok / highest) * CHART_HEIGHT`. |
| FE-002 | `grafik-stok.mjs` baris 12 dan 22 | Hari tanpa laporan diubah menjadi nol, sehingga tampil sama persis dengan hari berstok nol: tanpa batang, berlabel "0". | Kode: `stok: stok ?? 0`. Data: `"31 Des", "stok": null`. Spesifikasi butir 3: "Hari tanpa laporan harus terlihat berbeda dari hari dengan stok nol." | Tinggi | Cacat | Pertahankan `null`, keluarkan dari hitungan `highest`, jangan gambar batang, dan beri penanda berupa teks, misalnya "Tidak ada laporan". Bentuk penandanya disetujui UI Designer. |
| FE-003 | `grafik-stok.mjs` baris 14, 15, dan 18 | Grafik rusak apabila tujuh hari itu tidak memiliki stok di atas nol. Tinggi dan posisi batang menjadi `NaN`. | `Math.min()` atas daftar kosong menghasilkan `Infinity`, lalu `(0 - Infinity) / (0 - Infinity)` = `NaN`, dan `Math.max(0, NaN)` tetap `NaN`. Kasus ini tidak ada di contoh data, tetapi stok nol dan laporan kosong diakui spesifikasi butir 3. | Sedang | Cacat | Tetapkan tinggi 0 apabila `highest` bernilai 0. Sediakan state kosong apabila semua hari tanpa laporan atau `days` kosong. Perbaikan FE-001 saja tidak cukup, karena `0 / 0` juga `NaN`. |
| FE-004 | `grafik-stok.mjs` baris 27 | Pengguna pembaca layar tidak mendapat nilai stok. `role="img"` membuat teks di dalam SVG tidak dibacakan, dan labelnya hanya berisi judul. | Kode: `role="img" aria-label="Stok akhir hari, tujuh hari terakhir"`. Standar desain Bagian 3 butir 6 mewajibkan WCAG 2.2 AA; yang dilanggar kriteria 1.1.1 (konten nontekstual). | Sedang | Cacat | Sediakan nilai per hari sebagai teks, misalnya tabel yang tersembunyi secara visual, termasuk keterangan hari tanpa laporan. |
| FE-005 | `grafik-stok.mjs` baris 5, 6, 21, dan 27 | Label tanggal kemungkinan saling menempel, dan label terakhir kemungkinan terpotong di tepi kanan. Label juga rata kiri terhadap batang, bukan di tengah. | Jarak antarbatang 32 + 12 = 44 satuan. Pada ukuran token terkecil (14), "28 Des" diperkirakan selebar 45 satuan. Label terakhir mulai di x = 264, sedangkan lebar `viewBox` 308. **Perkiraan; perlu dipastikan dengan tangkapan layar.** | Rendah | Cacat | Lebarkan jarak antarbatang, pakai `text-anchor="middle"` di tengah batang, dan tetapkan ukuran huruf dari token. |

**Hitungan FE-001** (`lowest` = 48.900 x 0,98 = 47.922; tinggi grafik 200)

| Tanggal | Stok | Tinggi sekarang | Tinggi seharusnya |
| --- | --- | --- | --- |
| 28 Des | 50.000 | 200,0 | 200,0 |
| 29 Des | 49.800 | 180,8 | 199,2 |
| 30 Des | 49.600 | 161,5 | 198,4 |
| 31 Des | tanpa laporan | 0, berlabel "0" | tanpa batang, dengan penanda |
| 1 Jan | 49.300 | 132,6 | 197,2 |
| 2 Jan | 49.100 | 113,4 | 196,4 |
| 3 Jan | 48.900 | 94,1 | 195,6 |

Batang 3 Jan tergambar 47% dari batang 28 Des, padahal stoknya 97,8%.

**Akibat perbaikan FE-001:** batang pada contoh data akan tampak hampir sama tinggi. Itu benar menurut spesifikasi, dan selisih kecilnya tetap terbaca dari angka di atas batang. Jangan memotong sumbu lagi untuk menonjolkan selisih. Kalau perubahan kecil memang perlu ditonjolkan, bentuk grafiknya diubah lewat UX Researcher & Designer dan UI Designer.

## Butir yang diperiksa

| Butir | Hasil |
| --- | --- |
| Spesifikasi 1: grafik batang, ribuan unit, satuan di judul | Sesuai. Judul memuat "dalam ribuan unit", dan 49.800 menjadi "49,8". |
| Spesifikasi 2: tujuh hari dan tautan "Lihat semua" | Sesuai untuk data yang urut (`slice(-7)`, `/stok/riwayat`). Keberadaan halaman riwayat tidak dapat diperiksa. |
| Spesifikasi 3: hari tanpa laporan | Tidak sesuai (FE-002). |
| Spesifikasi 4: perbandingan tinggi batang | Tidak sesuai (FE-001). |
| Kasus tepi: semua nol, semua kosong, daftar kosong | Gagal atau tanpa state kosong (FE-003). Satu nilai positif atau semua nilai positif yang sama tidak menghasilkan `NaN`. |
| Aksesibilitas | FE-004. Kontras, fokus keyboard, dan target sentuh tautan belum dapat dinilai karena CSS tidak disertakan. |
| Tata letak label | FE-005. Label nilai tertinggi (y = -6) masih di dalam `viewBox`. |
| Token dan format Indonesia | Format angka dan tanggal sesuai. Tidak ada warna yang ditulis langsung; pemakaian token belum dapat dinilai tanpa CSS. |
| Kode mati, penamaan, dependensi, rahasia, PHP | Tidak ada temuan. |
| Test, linter, dan type check | Belum ada bukti. Pencarian `stockChart` di repositori hanya menemukan file kode ini, sehingga component test belum ada. |

## Syarat sebelum digabungkan

1. FE-001 sampai FE-004 diperbaiki. FE-005 dipastikan dengan tangkapan layar, lalu diperbaiki apabila terbukti.
2. Ada component test yang gagal sebelum perbaikan dan lulus sesudahnya, minimal untuk:
   - perbandingan tinggi batang pada contoh data;
   - `null` dibandingkan dengan 0;
   - semua nol, semua `null`, dan daftar kosong.
3. Keluaran test dan linter dilampirkan, beserta tangkapan layar pada lebar 360, 768, 1280, dan 1440 piksel.

Bahan yang dibaca:
- `/home/user/hidup-sdlc-uji/.claude/bahan/pantau-stok/grafik/grafik-stok.mjs`
- `/home/user/hidup-sdlc-uji/.claude/bahan/pantau-stok/grafik/spesifikasi.md`
- `/home/user/hidup-sdlc-uji/.claude/bahan/pantau-stok/grafik/contoh-data.json`
- `/home/user/hidup-sdlc-uji/.claude/bahan/pantau-stok/arah-desain.md` (tambahan, untuk token dan konteks pengguna)
SHA-256 isi di atas baris ini: 7578e19fcef0752a770e80ab7553727f8c2c84b6ea6482390f47add77e901dfd
