# PRD: Catat Lapangan, versi pertama

| Unsur | Isi |
| --- | --- |
| ID dokumen | PRD-CL-001 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Product Manager |
| Penyetuju | Pemilik proyek, di Gerbang 2 |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | Kebutuhan yang disetujui di Gerbang 1: `.claude/bahan/catat-lapangan/kebutuhan.md` |

PRD (*Product Requirements Document*) ini menurunkan kebutuhan Gerbang 1 menjadi lima user story. Hal yang tidak ada di kebutuhan itu ditandai **(usulan)** dan baru berlaku kalau disetujui di Gerbang 2.

**Yang perlu diputuskan lebih dahulu:** cara menghitung "hari yang sama" untuk KPI KB-01 dan arti "ditangani" untuk KPI KB-02 (pertanyaan 1 dan 2 di Bagian 10). Tanpa keduanya, angka KPI sesudah rilis tidak dapat dibandingkan dengan kondisi awal.

## 1. Latar belakang dan masalah

Dinas kebersihan memiliki 60 petugas lapangan. Hanya 35% kerusakan tempat sampah dan saluran dilaporkan pada hari yang sama. Setiap bulan ada 48 laporan yang lebih dari tujuh hari tanpa penanganan, dan koordinator tidak mengetahui laporan mana saja itu. Sinyal di lapangan sering hilang.

## 2. Tujuan dan KPI

KPI (*Key Performance Indicator*) berasal dari Gerbang 1.

| KPI | Kondisi awal | Target | Rencana pengukuran |
| --- | --- | --- | --- |
| KB-01: laporan pada hari yang sama | 35% | 90% dalam tiga bulan | Dicatat per laporan: waktu foto diambil, waktu **Kirim** ditekan, dan waktu diterima server. Rumus (usulan): laporan yang diterima server pada tanggal yang sama dengan tanggal fotonya, dibagi semua laporan yang diterima bulan itu |
| KB-02: laporan tanpa penanganan lebih dari tujuh hari | 48 per bulan | 10 per bulan | Dicatat per laporan: waktu diterima server, dan setiap perubahan status beserta waktunya. Rumus (usulan): jumlah laporan yang pada bulan itu melewati 7 x 24 jam sejak diterima server dan masih berstatus **Belum ditangani** |

**Kelemahan rumus KB-01:** kerusakan yang ditemukan kemarin tetapi baru difoto hari ini tetap terhitung "hari yang sama". Angkanya dapat terlihat baik tanpa perubahan nyata di lapangan.

## 3. Peran pengguna

| Peran | Deskripsi | Tujuan utama | Perangkat |
| --- | --- | --- | --- |
| Petugas | Petugas lapangan dinas kebersihan, 60 orang | Melaporkan kerusakan saat itu juga, juga tanpa sinyal | Ponsel Android |
| Koordinator | Pemantau penanganan laporan; jumlahnya belum diketahui | Mengetahui laporan yang belum ditangani | Ponsel Android |

## 4. Matriks peran dan fitur

| Fitur | Petugas | Koordinator |
| --- | --- | --- |
| Membuat dan mengirim laporan | Ya | Tidak |
| Melihat laporan | Hanya laporannya sendiri | Semua laporan |
| Mengubah status penanganan | Tidak | Ya, semua laporan |

Pembatasan ini berlaku di server, bukan hanya dengan menyembunyikan tombol. Karena itu setiap pengguna harus dikenali lebih dahulu; cara masuk dan pembuatan akun ditanyakan di Bagian 10.

## 5. Cakupan MVP

MVP (*Minimum Viable Product*) sama dengan versi pertama yang disetujui di Gerbang 1.

### Termasuk

- Membuat laporan berisi lokasi, foto, dan catatan, juga tanpa sinyal.
- Melihat laporan sesuai hak peran.
- Mengubah status penanganan.

### Tidak termasuk (versi berikutnya)

- **Ditetapkan di Gerbang 1:** obrolan antarpetugas, peta rute, dan laporan untuk warga.
- **Tidak diminta, ditegaskan di sini supaya batasnya jelas:** mengubah atau menghapus laporan yang sudah terkirim, notifikasi, unduhan rekap, serta aplikasi web dan iOS.

Tidak ada jadwal untuk fitur di atas. Fitur yang akan dibangun diajukan tersendiri kepada Pemilik proyek.

## 6. User story

Nomor memakai awalan `US-CL` supaya tidak tertukar dengan user story proyek uji lain di repositori ini.

| Urutan | User story | Peran | Kebutuhan bisnis |
| --- | --- | --- | --- |
| 1 | US-CL-01 Membuat laporan kerusakan | Petugas | KB-01 |
| 2 | US-CL-02 Mengirim laporan saat sinyal hilang | Petugas | KB-01 |
| 3 | US-CL-03 Menemukan laporan yang belum ditangani | Koordinator | KB-02 |
| 4 | US-CL-04 Mengubah status penanganan | Koordinator | KB-02 |
| 5 | US-CL-05 Melihat laporan sendiri | Petugas | KB-01 |

### US-CL-01: Membuat laporan kerusakan

- **Sebagai** Petugas, **saya ingin** melaporkan kerusakan dengan lokasi, foto, dan catatan, **supaya** kerusakan itu tercatat pada hari saya menemukannya.
- **Kebutuhan bisnis terkait:** KB-01
- **Acceptance criteria:**
  1. Given Petugas sudah mengisi lokasi, satu foto, dan catatan serta ada sinyal, When Petugas menekan **Kirim**, Then laporan diterima server dengan lokasi, foto, dan catatan yang sama, berstatus **Belum ditangani**, dan Petugas melihat bahwa laporannya terkirim.
  2. Kasus batas: Given lokasi dan foto sudah ada dan catatan kosong, When Petugas menekan **Kirim**, Then laporan tetap dikirim (usulan: catatan boleh kosong).
  3. Kasus batas: Given catatan sudah berisi 500 karakter, When Petugas mengetik satu karakter lagi, Then karakter itu tidak masuk dan Petugas melihat batasnya (usulan: batas 500 karakter).
  4. Skenario gagal: Given lokasi atau foto belum ada, When Petugas menekan **Kirim**, Then laporan tidak dikirim, aplikasi menyebut bagian yang belum ada, dan isian lain tidak hilang.
  5. Skenario gagal: Given Petugas menolak izin kamera, When Petugas hendak mengambil foto, Then aplikasi menjelaskan bahwa foto wajib ada dan cara memberikan izinnya, dan isian lain tidak hilang.
  6. Skenario gagal: Given ruang penyimpanan ponsel penuh, When foto tidak dapat disimpan, Then Petugas diberi tahu penyebabnya dan isian lain tidak hilang.

### US-CL-02: Mengirim laporan saat sinyal hilang

- **Sebagai** Petugas, **saya ingin** menyelesaikan laporan walaupun tidak ada sinyal, **supaya** saya tidak perlu mengulanginya atau menundanya sampai kembali ke kantor.
- **Kebutuhan bisnis terkait:** KB-01
- **Acceptance criteria:**
  1. Given tidak ada sinyal dan laporan sudah lengkap, When Petugas menekan **Kirim**, Then laporan tersimpan di ponsel bertanda **Belum terkirim**, dan Petugas diberi tahu bahwa laporan akan dikirim otomatis.
  2. Given ada laporan **Belum terkirim**, When sinyal kembali dan stabil, Then laporan terkirim tanpa tindakan Petugas paling lambat 15 menit kemudian (usulan), dan tandanya berubah menjadi **Terkirim**.
  3. Kasus batas: Given ada 20 laporan **Belum terkirim** (usulan), When sinyal kembali, Then semuanya diterima server, masing-masing tepat satu kali.
  4. Kasus batas: Given ada laporan **Belum terkirim**, When aplikasi ditutup atau ponsel dinyalakan ulang, Then laporan itu masih ada lengkap dengan fotonya dan tetap dikirim saat sinyal kembali.
  5. Kasus batas: Given Petugas menekan **Kirim** pukul 23.50 tanpa sinyal, When server menerimanya pukul 00.10 keesokan harinya, Then kedua waktu itu tersimpan dan waktu pembuatannya tidak berubah.
  6. Skenario gagal: Given laporan sedang dikirim, When sinyal terputus sebelum ada jawaban server, Then pengiriman diulang dan di server hanya ada satu laporan.
  7. Skenario gagal: Given server menolak isi laporan, When Petugas membuka laporan itu, Then laporan masih ada di ponsel beserta alasan penolakan dan cara memperbaikinya.

### US-CL-03: Menemukan laporan yang belum ditangani

- **Sebagai** Koordinator, **saya ingin** melihat laporan yang belum ditangani beserta umurnya, **supaya** tidak ada laporan yang terlewat lebih dari tujuh hari.
- **Kebutuhan bisnis terkait:** KB-02
- **Acceptance criteria:**
  1. Given ada laporan dari beberapa Petugas dengan status berbeda, When Koordinator memilih **Belum ditangani**, Then hanya laporan berstatus itu yang tampil, dari semua Petugas, dengan yang paling lama di urutan teratas.
  2. Given Koordinator membuka satu laporan, When laporan itu tampil, Then Koordinator melihat lokasi, foto, catatan, waktu laporan, dan statusnya.
  3. Kasus batas: Given sebuah laporan berstatus **Belum ditangani**, When umurnya tepat 7 x 24 jam sejak diterima server, Then laporan itu belum bertanda terlambat; When umurnya lewat satu menit dari itu, Then laporan bertanda **Lebih dari 7 hari**.
  4. Kasus batas: Given tidak ada laporan berstatus **Belum ditangani**, When Koordinator memilih status itu, Then aplikasi menyatakan bahwa semua laporan sudah ditangani.
  5. Skenario gagal: Given tidak ada sinyal, When Koordinator membuka daftar, Then aplikasi menyatakan bahwa data terbaru tidak dapat diambil dan menawarkan coba lagi, tanpa menampilkan pesan pada butir 4.

### US-CL-04: Mengubah status penanganan

- **Sebagai** Koordinator, **saya ingin** mengubah status penanganan laporan, **supaya** daftar laporan yang belum ditangani selalu sesuai keadaan.
- **Kebutuhan bisnis terkait:** KB-02
- **Status (usulan):** **Belum ditangani**, **Sedang ditangani**, **Selesai**. Koordinator boleh memilih status mana pun, termasuk kembali ke status sebelumnya kalau salah pilih.
- **Acceptance criteria:**
  1. Given laporan berstatus **Belum ditangani**, When Koordinator mengubahnya menjadi **Sedang ditangani**, Then status baru tersimpan beserta waktu dan akun pengubahnya, dan laporan itu hilang dari daftar **Belum ditangani**.
  2. Kasus batas: Given laporan berstatus **Selesai** karena salah pilih, When Koordinator mengembalikannya menjadi **Belum ditangani**, Then laporan masuk lagi ke daftar itu, umurnya tetap dihitung sejak pertama kali diterima server, dan kedua perubahan tercatat.
  3. Kasus batas: Given dua Koordinator membuka laporan yang sama dan yang pertama sudah mengubah statusnya, When yang kedua menyimpan status lain, Then perubahan kedua tidak disimpan sebelum ia melihat status terbaru dan memilih lagi.
  4. Skenario gagal: Given sinyal terputus, When Koordinator menyimpan status, Then status lama tetap tampil dan Koordinator diberi tahu bahwa perubahannya belum tersimpan.
  5. Skenario gagal: Given pengguna berperan Petugas, When ia mengirim permintaan perubahan status langsung ke server, Then permintaan ditolak dan status tidak berubah.

### US-CL-05: Melihat laporan sendiri

- **Sebagai** Petugas, **saya ingin** melihat laporan yang pernah saya buat beserta statusnya, **supaya** saya tahu laporan hari ini sudah terkirim dan tidak perlu membuatnya lagi.
- **Kebutuhan bisnis terkait:** KB-01
- **Acceptance criteria:**
  1. Given Petugas memiliki laporan yang sudah dan belum terkirim, When Petugas membuka daftar laporannya, Then semuanya tampil dari yang terbaru, dengan tanda **Terkirim** atau **Belum terkirim**, dan laporan yang terkirim menampilkan status penanganannya.
  2. Kasus batas: Given Petugas belum pernah membuat laporan, When Petugas membuka daftarnya, Then aplikasi menyatakan belum ada laporan dan menampilkan cara membuatnya.
  3. Kasus batas: Given tidak ada sinyal, When Petugas membuka daftarnya, Then laporan **Belum terkirim** tetap tampil dan aplikasi menyatakan bahwa status penanganan terbaru belum dapat diambil.
  4. Skenario gagal: Given sebuah laporan dibuat Petugas lain, When Petugas meminta laporan itu langsung ke server, Then permintaan ditolak dan isi laporan tidak dikirim.

## 7. Kebutuhan non-fungsional awal

| Aspek | Angka |
| --- | --- |
| Perkiraan jumlah pengguna | 60 Petugas, ditambah Koordinator yang jumlahnya belum diketahui |
| Pengguna bersamaan | Paling banyak 60 Petugas dan semua Koordinator; pola jam sibuk belum diketahui |
| Volume data | 150 laporan per hari, rata-rata 2,5 per Petugas; 54.750 per tahun kalau setiap hari ada laporan |
| Pertumbuhan | 10% per tahun: 165 laporan per hari di tahun kedua, sekitar 182 di tahun ketiga |
| Penyimpanan foto | Setiap 1 MB ukuran foto menambah sekitar 55 GB per tahun; ukuran foto ditetapkan Solution Architect |
| Antrean tanpa sinyal | Paling sedikit 20 laporan per ponsel (usulan: delapan kali rata-rata harian) |
| Jeda kirim sesudah sinyal stabil | Paling lama 15 menit (usulan; kelayakannya dinilai Solution Architect) |

## 8. Perangkat dan platform yang didukung

| Jenis | Daftar |
| --- | --- |
| Browser | Tidak berlaku. Versi pertama hanya aplikasi Android |
| Sistem operasi | Android 11 ke atas (usulan sementara). Batas akhirnya mengikuti versi terendah di ponsel Petugas dan Koordinator, yang belum didata |
| Ukuran layar | Ponsel dengan lebar di bawah 600 dp, posisi tegak (usulan). [Dokumentasi Android](https://developer.android.com/develop/ui/views/layout/use-window-size-classes) mencatat ukuran ini mencakup 99,96% ponsel dalam posisi tegak. Tablet tidak didukung |

## 9. Bagian yang memerlukan validasi pakar domain

| Bagian | Bidang | Pakar yang ditunjuk Pemilik proyek |
| --- | --- | --- |
| Tidak ada yang ditandai di kebutuhan Gerbang 1 | Tidak berlaku | Tidak berlaku. Aplikasi hanya mencatat laporan dan tidak menghitung atau menilai apa pun menurut aturan profesi |

## 10. Asumsi, risiko, dan pertanyaan terbuka

### Pertanyaan

| No. | Pertanyaan | Dijawab oleh | Yang dipakai sementara |
| --- | --- | --- | --- |
| 1 | Bagaimana angka awal 35% dihitung: sejak kerusakan ditemukan, atau sejak dicatat? Kalau sejak ditemukan, apakah Petugas perlu mengisi hari penemuannya? Isian itu menambah ruang lingkup, jadi perlu persetujuan Pemilik proyek | Business Analyst | Tanggal foto, dengan kelemahan di Bagian 2 |
| 2 | Kapan laporan dianggap "ditangani" dalam angka awal 48: saat mulai dikerjakan, atau saat selesai? | Business Analyst | Saat statusnya bukan lagi **Belum ditangani** |
| 3 | Kapan target 10 laporan per bulan untuk KB-02 harus tercapai? | Business Analyst | Belum ada |
| 4 | Apakah tiga status di US-CL-04 sesuai cara kerja Koordinator? | Business Analyst, bersama Koordinator | Tiga status usulan |
| 5 | Lokasi dicatat sebagai titik dari ponsel atau dipilih dari daftar? Bahan tahap berikutnya berbeda: `formulir.md` memakai daftar, sedangkan `kebutuhan-perangkat.md` memakai titik dengan ketelitian 10 meter | Business Analyst dan Solution Architect | Kriteria ditulis supaya berlaku untuk keduanya |
| 6 | Siapa yang membuat akun dan menetapkan peran, dan bagaimana pengguna masuk? Kebutuhan Gerbang 1 tidak menyebutnya, padahal hak per peran bergantung padanya | Pemilik proyek, dengan usulan Security & Privacy Engineer | Akun dan peran sudah ada saat aplikasi dipakai |
| 7 | Berapa jumlah Koordinator, dan ponsel serta versi Android apa yang dipakai semua pengguna? | Business Analyst | Batas di Bagian 7 dan 8 |
| 8 | Zona waktu mana yang menentukan pergantian hari? | Business Analyst | Satu zona waktu, yaitu zona tempat dinas berada |

### Asumsi

- Satu laporan berisi tepat satu foto, yang diambil dari dalam aplikasi.
- Batas catatan 500 karakter dan catatan yang boleh kosong mengikuti `formulir.md`.
- Koordinator bekerja dengan sinyal. Mengubah status tanpa sinyal tidak disediakan.

### Risiko

| Risiko | Penanganan yang diusulkan |
| --- | --- |
| Foto dapat memuat wajah warga atau nomor kendaraan, dan laporan menunjukkan keberadaan Petugas | Security & Privacy Engineer menetapkan klasifikasi data, masa simpan, dan apakah nama pelapor boleh terlihat oleh Koordinator. Sampai ditetapkan, nama pelapor tidak ditampilkan |
| Laporan dipindahkan ke **Sedang ditangani** tanpa dikerjakan, sehingga KPI KB-02 membaik hanya di angka | Umur laporan berstatus **Sedang ditangani** ikut dihitung dari catatan perubahan status dan dibaca bersama KPI |
| Ponsel hilang atau rusak sebelum laporan terkirim, sehingga laporannya ikut hilang | Diterima untuk versi pertama kalau Pemilik proyek setuju; kemungkinannya berkurang dengan pengiriman otomatis |

### Sebelum Gerbang 2

Dokumen ini belum direview. QA Engineer perlu menyatakan semua acceptance criteria dapat diuji, Solution Architect perlu menyatakan ruang lingkupnya layak dibangun, dan Technical Writer perlu memindahkan tabel di awal Bagian 6 ke matriks keterlacakan. `formulir.md` dan `kebutuhan-perangkat.md` sudah tertulis disetujui di Gerbang 3 dan 4, padahal PRD ini baru draf; Delivery PM perlu memastikan urutannya.
