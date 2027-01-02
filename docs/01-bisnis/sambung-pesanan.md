# Masalah bisnis dan KPI: Sambung Pesanan

| Unsur | Isi |
| --- | --- |
| ID dokumen | BA-SAMBUNG-01 |
| Versi dan status | v0.1, Draf |
| Penyusun | `business-analyst` |
| Penyetuju | Pemilik proyek (belum ditetapkan) |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | Catatan wawancara toko dan gudang, Desember 2026 (tiga wawancara) |

## 1. Masalah

**Data setiap pesanan diketik ulang dengan tangan sebelum dikirim, sekitar 120 pesanan sehari.** Akibatnya ada tiga:

| Akibat | Siapa yang terkena | Yang sudah diketahui | Yang belum diketahui |
| --- | --- | --- | --- |
| Alamat salah ketik dan paket kembali | Toko, pembeli | 9 paket dalam satu minggu. Ongkos kirim ulang kira-kira Rp18.000 per paket, jadi sekitar Rp162.000 minggu itu | Apakah minggu itu biasa atau sedang buruk |
| Waktu petugas habis untuk mengetik | Gudang | Mulai pukul 15.00, kadang selesai pukul 18.00, kadang lebih | Lama sebenarnya; belum pernah dihitung |
| Status kiriman tidak terlihat di luar gudang | Layanan pelanggan, pembeli | Nomor resi baru didapat setelah menelepon gudang | Jumlah pertanyaan per hari; hanya disebut "sering" |

Ada satu keluhan lain: pesanan yang masuk sesudah kurir datang baru dikirim besok. Belum jelas apakah ini berkaitan dengan pengetikan atau hanya soal jam kurir.

Ongkos kirim ulang saja tergolong kecil. Besarnya masalah ini lebih ditentukan oleh jam kerja gudang dan layanan pelanggan, dan keduanya belum diukur. Karena itu, pengukuran di bagian 3 perlu selesai sebelum biaya perbaikan diputuskan.

## 2. KPI

Semua target adalah **usulan business-analyst**, bukan angka dari wawancara. Target berlaku tiga bulan setelah cara kerja baru berjalan, dan perlu disetujui kepala toko.

| KPI | Kondisi awal | Target usulan | Cara mengukur |
| --- | --- | --- | --- |
| Paket kembali karena alamat salah ketik, per minggu | 9 (satu minggu, menurut kepala toko) | Paling banyak 2 | Gudang mencatat setiap paket kembali beserta sebabnya |
| Waktu mengetik data kiriman, per hari | Belum diukur | Setengah dari kondisi awal | Catat jam mulai, jam selesai, jumlah petugas, dan jumlah pesanan |
| Pesanan yang diserahkan ke kurir pada hari yang sama | Belum diukur | Ditetapkan setelah pengukuran | Bandingkan jumlah pesanan masuk dengan yang diserahkan hari itu; pisahkan yang masuk sesudah kurir datang |
| Pertanyaan "paket saya sudah dikirim atau belum", per hari | Belum diukur | Setengah dari kondisi awal | Layanan pelanggan memberi satu tanda hitung untuk setiap pertanyaan |

## 3. Mengisi kondisi awal

Catat keempat angka itu selama **dua minggu kerja biasa**, tanpa mengubah cara kerja. Cukup satu lembar di gudang dan satu lembar di layanan pelanggan. Tulis jumlahnya saja, tanpa nama atau alamat pembeli. Jumlah pesanan harian ikut dicatat supaya minggu ramai dan minggu sepi dapat dibandingkan.

## 4. Permintaan yang belum diputuskan

| Permintaan | Kebutuhan di baliknya | Yang perlu dipastikan dahulu |
| --- | --- | --- |
| Kepala toko: robot yang mengetik ke situs kurir | Data pesanan tidak diketik ulang, dan alamat tidak berubah saat disalin | Apakah alamat salah karena diketik ulang, atau sudah salah sejak ditulis pembeli |
| Petugas gudang: jadwal kurir diundur | Pesanan sore tetap terkirim hari itu | Pukul berapa kurir datang, berapa pesanan yang tertinggal, dan apakah kurir bersedia |

Keduanya adalah usulan jalan keluar, jadi dinilai setelah masalah dan KPI disepakati.

## 5. Batas dan catatan

- **Di luar cakupan:** retur barang dan pembayaran ke pemasok. Paket yang kembali karena salah alamat tetap termasuk.
- **Aturan yang berjalan sekarang, perlu dikukuhkan kepala toko:** toko menanggung ongkos kirim ulang (sumber: kepala toko); pesanan yang masuk sesudah kurir datang dikirim besok (sumber: petugas gudang).
- **Data pribadi:** nama dan alamat pembeli diteruskan ke kurir, sehingga [UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi](https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undang-undang-nomor-27-tahun-2022) perlu diperhatikan. Kewajiban rincinya dinilai bersama Security & Privacy Engineer saat intake, bersamaan dengan tingkat proyek.
- **Asumsi:** kesembilan paket kembali memang karena salah ketik. Cara memeriksanya: cocokkan alamat di pesanan asli dengan alamat di resi.

## 6. Pertanyaan untuk kepala toko

1. Apakah 9 paket kembali dalam seminggu itu biasa? Berapa hari dalam seminggu toko mengirim pesanan?
2. Apakah Rp18.000 hanya ongkos kirim ulang, atau sudah termasuk ongkos paket kembali?
3. Dari mana pesanan masuk, dan siapa yang menulis alamatnya pertama kali?
4. Pukul berapa kurir datang, dan berapa orang yang mengetik setiap sore?
5. Apakah target di bagian 2 dapat diterima? Siapa yang bertanggung jawab atas setiap angkanya?
6. Siapa yang menjadi Pemilik proyek ini?
