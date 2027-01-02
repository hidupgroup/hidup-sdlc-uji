Skill dimuat: piagam, standar-desain, gerbang, dokumentasi, protokol-review

# Catatan desain: ringkasan pagi Pantau Stok

| Metadata | Isi |
| --- | --- |
| ID dan versi | UI-RINGKASAN-PAGI, v0.1 |
| Status | Draf, menunggu review |
| Penyusun | UI Designer |
| Penyetuju | Pemilik proyek, di Gerbang 3 |
| Diperbarui | 2 Januari 2027 |
| Terkait | `ringkasan-pagi.html`; `.claude/bahan/pantau-stok/arah-desain.md` v1.0 |

Layar ini menjawab satu pertanyaan kepala gudang: barang mana yang harus dipesan hari ini. Buka `ringkasan-pagi.html` di browser; tautan di bawah garis putus-putus menampilkan state lain dan bukan bagian aplikasi. Semua data palsu. Tombol dan "Lihat semua" belum membuka layar lain.

## Keputusan

| Keputusan | Alasan |
| --- | --- |
| Urutan baca: jumlah barang, tombol pesan, lalu lima barang | Di tablet 768 x 1024 semuanya terlihat tanpa menggulir, sesuai waktu baca satu menit |
| Angka 40 piksel hanya untuk jumlah barang di bawah batas | Satu angka utama; sisa stok per barang memakai 22 piksel |
| Daftar berupa baris barang, sisa, dan batas, bukan kartu | Mengikuti papan jadwal dan lembar inventaris di arah desain, dan angkanya dapat dibandingkan lurus ke bawah |
| Jingga hanya untuk jumlah di bawah batas dan kata "Habis" | Kelima barang sudah pasti di bawah batas. Mewarnai semuanya tidak menambah informasi |
| Tombol "Buat daftar pesanan" di dekat "12 barang", bukan di bawah daftar | Tindakan utama langsung terlihat |
| Selisih stok dan batas tidak ditampilkan | Mudah terbaca sebagai jumlah yang harus dipesan, padahal aturan jumlah pesanan belum ada |
| Font Public Sans disematkan di file | Tampilan sama di setiap perangkat tanpa internet. Lisensinya SIL Open Font License 1.1 |

## State

| State | Yang dilihat kepala gudang |
| --- | --- |
| Berisi | 12 barang di bawah batas, lima yang paling mendesak, dan waktu data |
| Memuat | Judul gudang, keterangan sedang memuat, dan lima baris pengganti tanpa animasi |
| Kosong | "0 barang", waktu data, dan saran memuat ulang kalau ada barang keluar sesudahnya |
| Galat | Jumlah barang dinyatakan belum diketahui, bukan nol, dengan tombol muat ulang dan saran memeriksa rak |
| Tanpa izin akses | Penjelasan tanpa menyebut nama atau data gudang lain, dan tombol ke gudang sendiri |
| Luring | Data terakhir yang tersimpan beserta waktunya. Tombol pesan nonaktif dan alasannya tertulis. Tanpa data tersimpan, pakai state galat |

Kalau barang di bawah batas kurang dari lima, judul daftar mengikuti jumlahnya. Kalau jumlahnya lima atau kurang, "Lihat semua" disembunyikan.

## Hasil pemeriksaan pembuat

Diukur dengan Chromium pada 24 kombinasi: enam state di lebar 360, 768, 1280, dan 1440 piksel.

| Pemeriksaan | Hasil |
| --- | --- |
| Isi keluar dari layar atau panel | Tidak ada, juga dengan nama barang 79 karakter dan angka 125.000 di lebar 320, 360, dan 768 |
| Kontras teks terendah | 4,97:1, yaitu jingga di atas latar halaman; syaratnya 4,5:1 |
| Target sentuh | Semua minimal 44 x 44 piksel |
| Fokus keyboard | Terlihat, dengan urutan tombol pesan lalu "Lihat semua" |
| JavaScript | Tidak ada |

Pada lebar 320 dengan data sepanjang itu, beberapa kata di nama barang terpenggal. Ini pemeriksaan pembuat, bukan review. Yang belum dilakukan: tangkapan layar resmi oleh QA Engineer, uji pembaca layar, walkthrough dengan kepala gudang, dan kritik desain oleh desainer lain.

## Perlu keputusan

| No. | Pertanyaan | Dijawab oleh | Yang dipakai sementara |
| --- | --- | --- | --- |
| 1 | Apa ukuran "paling mendesak"? | Business Analyst | Sisa stok terkecil dibandingkan batasnya |
| 2 | Apakah daftar pesanan memuat semua 12 barang atau hanya lima? | UX Researcher & Designer | Belum ditetapkan di layar. Letak tombol mengesankan semua 12 |
| 3 | Apakah stok yang sama dengan batas ikut dihitung? | Business Analyst | Tidak, karena arah desain menulis "di bawah batas" |
| 4 | Setelah berapa lama data dianggap terlalu lama untuk dipakai memesan? | Business Analyst | Hanya waktu data yang ditampilkan, tanpa peringatan |
| 5 | Apakah data terakhir boleh tersimpan di perangkat untuk keadaan luring? | Solution Architect, Security & Privacy Engineer | Ya |
| 6 | Siapa yang mengurus hak akses kepala gudang? | Product Manager | Atasan pengguna |
| 7 | Bolehkah token tambahan di bawah masuk ke arah desain? | Pemilik proyek | Dipakai di file ini dan diberi tanda usulan |
| 8 | Di mana persetujuan arah desain v1.0 dicatat? | Delivery PM | Status di arah desain diikuti; catatannya tidak ada di log keputusan repositori ini |

Token tambahan yang diusulkan, karena arah desain belum mengaturnya:

| Token | Nilai |
| --- | --- |
| `--weight-text`, `--weight-strong` | 400, 700 |
| `--leading-tight`, `--leading-text` | 1,2 dan 1,5 |
| `--border`, `--focus-ring` | 1, 3 piksel |
| `--target` | 44 piksel |
| `--page`, `--measure` | 960 piksel, 60 karakter |
| `--unit` | 8 karakter, lebar kolom satuan |
| Batas perubahan tata letak | 768 piksel |
