Skill dimuat: piagam, protokol-review

# Retrospektif Pantau Stok, rilis 0.3 sampai 0.6

Versi 0.1, **Draf**, 2 Januari 2027. Penyusun: Process Improvement Lead. Penyetuju usulan: Pemilik Standar. ID dokumen: menunggu Technical Writer. Sumber angka: `.claude/bahan/pantau-stok/data-proses.md`.

## Kesimpulan

1. **Teks layar adalah koreksi yang paling sering berulang:** 3 dari 5 koreksi Pemilik proyek, di tiga rilis berbeda.
2. **Rilis 0.5 paling bermasalah, dan 0.6 paling baik.** Satu rilis yang baik belum membuktikan perbaikan: 0.4 juga membaik sebelum 0.5 memburuk.
3. **Sebagian besar masalah sudah ada aturannya di standar sekarang, tetapi tetap lolos.** Karena itu ketiga usulan di bawah menambah bukti pemeriksaan, bukan larangan baru.

Keputusan yang diminta dari Pemilik Standar: setujui atau tolak U1, U2, dan U3. Kalau hanya satu yang dijalankan, pilih U1, karena buktinya berasal dari tiga rilis. **Belum ada usulan yang berlaku.**

## Angka per rilis

| Rilis | Perubahan | Major | Revisi sesudah selesai (per 10 perubahan) | Bug lolos (per 10 perubahan) | Waktu siklus |
| --- | --- | --- | --- | --- | --- |
| 0.3 | 10 | 2 (20%) | 4 (4,0) | 3 (3,0) | 8 hari |
| 0.4 | 12 | 3 (25%) | 3 (2,5) | 2 (1,7) | 7 hari |
| 0.5 | 8 | 1 (12,5%) | 5 (6,3) | 4 (5,0) | 9 hari |
| 0.6 | 10 | 2 (20%) | 2 (2,0) | 1 (1,0) | 6 hari |
| Jumlah | 40 | 8 (20%) | 14 (3,5) | 10 (2,5) | – |

Rilis 0.5 memuat perubahan paling sedikit, tetapi revisi dan bug-nya paling banyak. Data ini tidak menjelaskan sebabnya.

## Temuan proses

| No. | Temuan | Bukti | Aturan yang sudah ada |
| --- | --- | --- | --- |
| T1 | Teks layar lolos dari tahap 3 dan 6 | "Submit" (0.3), "HTTP 500" (0.5), "overview" (0.6) | Piagam 5.4 butir 8 dan 12 |
| T2 | Desain diajukan sebelum lengkap | Gerbang 3 rilis 0.5 ditolak karena state kosong dan galat belum dirancang; warna peringatan tidak terbaca (tahap 3) | Piagam 5.4 butir 2 dan 10 |
| T3 | Kasus batas tidak tertangkap | Tiga dari empat bug 0.5: saringan hilang sesudah dimuat ulang dan tanggal salah (tahap 7), stok negatif diterima (tahap 6) | Piagam 5.3 butir 2 mewajibkan kasus batas, tanpa menyebut jenisnya |
| T4 | Halaman ringkasan terbuka dalam 9 detik | Koreksi 4, rilis 0.5, tahap 4 | Piagam 5.5 butir 13 dan 5.6 butir 6 |
| T5 | Stok tampil tanpa satuan | Koreksi 2, rilis 0.4, tahap 3 | Arah desain Pantau Stok kini melarang angka tanpa satuan |

T4 dan T5 masing-masing baru terjadi sekali, jadi dicatat dan dipantau tanpa usulan aturan.

## Usulan perbaikan

Masa uji coba setiap usulan adalah dua rilis Pantau Stok sesudah disetujui.

| Unsur | U1. Daftar teks layar | U2. Tabel state per layar | U3. Kasus batas wajib |
| --- | --- | --- | --- |
| Masalah | T1 | T2 | T3 |
| Bukti | 3 koreksi dalam 4 rilis | 1 penolakan gerbang dan 1 bug tahap 3 | 3 bug dalam 1 rilis |
| Perubahan | UI Designer mendaftar semua judul, label tombol, dan pesan galat. QA Engineer mencocokkannya di Gerbang 3 dan pada tangkapan layar tahap 7. Teks di luar daftar adalah cacat; kode galat hanya masuk log | UX Researcher & Designer mengisi tabel layar × enam state, dengan tautan desain atau alasan "tidak berlaku"; UI Designer menambahkan hasil ukur kontras. Delivery PM tidak mengajukan Gerbang 3 selama ada sel kosong | Setiap user story menguji empat hal yang relevan: muat ulang halaman, pergantian tanggal, nilai nol, dan nilai negatif. Engineer menulis test-nya di tahap 6, dan QA Engineer memeriksanya di tahap 7 |
| Tempat aturan | Skill `standar-desain` Bagian 5 | Template `kriteria-gerbang.md` | Profil `qa-engineer` dan skill `standar-kode` |
| Ukuran keberhasilan | Tidak ada koreksi teks layar, dan seluruh daftar sudah diperiksa | Tidak ada penolakan karena state, dan tidak ada bug asal tahap 3 | Tidak ada bug dari keempat jenis itu, dan bug lolos paling banyak 1,0 per 10 perubahan (sekarang 2,5) |
| Rencana pembatalan | Dua koreksi teks layar atau lebih: hapus kewajiban daftar, kembali ke checklist sekarang | Tabel tidak pernah menemukan kekurangan sebelum review: hapus, karena hanya menambah kerja | Bug lolos tetap 2,5 atau lebih per 10 perubahan, atau waktu siklus di atas 9 hari karena pengujian ini: hapus kewajibannya |

Sesudah uji coba, saya melaporkan hasilnya dan mengusulkan untuk mempertahankan, mengubah, atau membatalkan. Dua rilis adalah contoh kecil, jadi hasil baik pun tetap dipantau pada evaluasi triwulanan.

## Data yang belum ada dan pertanyaan

| Untuk | Pertanyaan | Akibat selama belum terjawab |
| --- | --- | --- |
| Delivery PM | Tahap mana yang seharusnya menangkap 6 bug pada rilis 0.3, 0.4, dan 0.6? | Asal bug hanya diketahui untuk rilis 0.5; U3 bertumpu pada satu rilis |
| Delivery PM | Berapa batas waktu buka halaman ringkasan yang disetujui? | Belum jelas apakah T4 berarti angkanya tidak ada atau ujinya terlewat |
| Delivery PM | Berapa temuan review yang valid, waktu siklus dan pemakaian per tahap, dan kapan setiap rilis terbit? | Efektivitas review, tahap yang lambat, biaya, dan proporsi Major per bulan tidak dapat dihitung |
| Pemilik Standar | Apakah tiga koreksi teks layar memenuhi syarat jalur cepat Piagam 8.2? Teks bagian itu tidak ada di repositori ini | U1 diajukan sebagai usulan biasa |
