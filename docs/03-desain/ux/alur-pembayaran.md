# Alur dan wireframe US-05: membayar tiket, Tiket Pentas

| Unsur | Isi |
| --- | --- |
| ID dokumen | UX-US-05 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | UX Researcher & Designer |
| Penyetuju | Pemilik proyek (Gerbang 3) |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/tiket-pentas/`: `cerita-pembayaran.md` (US-05), `aturan-bayar.md`, `ruang-lingkup.md` |

Semua nama, harga, dan nomor pesanan di wireframe adalah data palsu. Singkatan "AC" berarti *acceptance criteria*, yaitu butir 1 sampai 6 di US-05.

## 1. Yang perlu diputuskan lebih dahulu

Alurnya lengkap dari memilih cara bayar sampai tiket terbuka, termasuk jalur gagal. Empat hal berikut belum dijawab bahan dan dapat mengubah wireframe. Pertanyaan lain ada di Bagian 7.

| No. | Pertanyaan untuk Product Manager | Yang dipakai di wireframe ini | Akibat kalau jawabannya lain |
| --- | --- | --- | --- |
| P1 | Kursi dilepas sesudah 10 menit (AC 1), tetapi hasil belum pasti dapat berubah sampai 15 menit kemudian (AC 4). Apakah kursi tetap ditahan selama hasilnya belum pasti? | **Ya, ditahan sampai hasilnya pasti.** | Kursi dapat terjual ke orang lain, lalu pembayaran pertama dinyatakan berhasil. Pembeli sudah membayar tanpa kursi, sedangkan pengembalian uang di luar ruang lingkup. Jawaban "ya" mengubah bunyi AC 1 yang sudah disetujui, jadi perlu change request |
| P2 | Apa yang terjadi kalau sesudah 15 menit hasilnya tetap belum pasti? | Layar 4 berganti ke Layar 7, "sedang kami periksa". Tidak ada tombol bayar | Perlu batas akhir penahanan kursi dan pihak yang memutuskan |
| P3 | Kalau jumlah yang dibayar berbeda, atau uang masuk sesudah batas 10 menit, siapa yang menangani, berapa lama, dan bagaimana nasib uangnya? | Layar 7 tanpa janji waktu dan tanpa janji pengembalian uang | Teks Layar 7 belum boleh dipakai di aplikasi sebelum ini dijawab |
| P4 | Status `gagal` tidak dapat berubah lagi. Apakah pembeli boleh mencoba bayar lagi untuk kursi yang sama selama 10 menitnya belum habis? | **Boleh, sebagai percobaan baru dengan sisa waktu yang sama.** Waktu tidak diulang dari 10 menit | Kalau tidak boleh, Layar 6 langsung mengarah ke pemilihan kursi |

**Arah desain belum ada.** Standar Desain Bagian 1 mensyaratkan `docs/03-desain/arah-desain.md` disetujui sebelum layar dirancang, dan saya tidak menemukannya di repositori. Karena itu dokumen ini hanya memuat alur, susunan, dan teks usulan, tanpa keputusan warna, huruf, atau gaya. Dokumen ini belum dapat diajukan ke Gerbang 3 sebelum arah desain disetujui.

## 2. Pengguna dan alur

**Pembeli** membayar lewat ponsel, sering berpindah ke aplikasi bank atau dompet digital, dan dikejar waktu 10 menit. Hanya pemakaian ponsel yang berasal dari bahan; sisanya asumsi yang perlu diuji ke calon pembeli. Yang paling dicemaskan pada alur ini: "uang saya sudah keluar, apakah kursinya jadi milik saya?" Setiap layar hasil harus menjawab pertanyaan itu di baris pertama.

```mermaid
flowchart TD
  A[Langkah 1: kursi dipilih, ditahan 10 menit] --> L1[Layar 1: pilih cara bayar]
  L1 -->|Lanjut bayar| L2[Layar 2: halaman penyedia pembayaran]
  L1 -->|Batalkan pesanan, dengan konfirmasi| A0[Pilih kursi]
  L2 -->|Kembali, ditutup, atau tombol kembali browser| C{Periksa status ke server}
  C -->|menunggu, waktu masih ada| L3[Layar 3: pembayaran belum selesai]
  L3 -->|Lanjutkan pembayaran yang sama| L2
  L3 -->|Batalkan pesanan, dengan konfirmasi| A0
  C -->|belum-pasti| L4[Layar 4: menunggu kepastian]
  L4 -->|berhasil| L5
  L4 -->|gagal| L6
  L4 -->|lewat 15 menit, P2| L7
  C -->|berhasil| L5[Layar 5: tiket]
  C -->|gagal| L6[Layar 6: pembayaran tidak berhasil]
  L6 -->|waktu masih ada| L1
  L6 -->|waktu habis| A0
  C -->|waktu habis dan penyedia memastikan belum ada pembayaran| L8[Layar 8: waktu habis]
  L1 -->|waktu habis, penyedia belum dibuka| L8
  L3 -->|waktu habis| C
  L8 --> A0
  C -->|jumlah berbeda| L7[Layar 7: sedang diperiksa]
  L7 -->|pemeriksaan selesai, P3| C
  L5 -.->|dibuka lagi kapan saja| L9[Layar 9: Tiket saya]
  L9 --> L5
```

### Satu alamat pesanan, layar mengikuti status

Setiap pesanan punya satu alamat. Saat alamat itu dibuka, dimuat ulang, atau dituju kembali dari penyedia, aplikasi menanyakan status ke server lalu menampilkan layar yang sesuai. Keterangan di alamat kembali dari penyedia tidak dipakai sebagai bukti berhasil.

| Status | Waktu masih ada | Waktu habis |
| --- | --- | --- |
| `menunggu`, halaman penyedia belum dibuka | Layar 1 | Layar 8 |
| `menunggu`, halaman penyedia sudah dibuka | Layar 3 | Periksa ke penyedia dahulu, lalu Layar 8 hanya kalau pasti belum ada pembayaran |
| `belum-pasti` | Layar 4 | Layar 4 (P1) |
| `berhasil` | Layar 5 | Layar 5 |
| `gagal` | Layar 6, varian A | Layar 6, varian B |
| Ditandai untuk diperiksa | Layar 7 | Layar 7 |

Pemeriksaan di baris kedua penting: pembeli yang membayar pada menit ke-9 dapat kembali sesudah menit ke-10, sebelum pemberitahuan penyedia tiba. Layar "waktu habis" yang muncul terlalu cepat akan mendorongnya membeli lagi.

## 3. Mencegah pembayaran ganda (AC 5)

| Keadaan | Yang terjadi |
| --- | --- |
| Tombol bayar diketuk dua kali | Ketukan pertama mengubah tombol menjadi "Membuka halaman pembayaran…" dan menonaktifkannya. Server hanya membuat satu pembayaran aktif per pesanan |
| Koneksi putus sesudah tombol diketuk | Saat dicoba lagi, server memberikan pembayaran yang sama, bukan yang baru |
| Pembeli menekan tombol kembali di browser | Layar 3, dengan tombol yang membuka pembayaran yang sama |
| Pesanan dibuka di dua tab atau dua perangkat | Status diperiksa lagi saat tombol diketuk. Tab yang tertinggal diarahkan ke layar yang benar |
| Hasil belum pasti | Tidak ada tombol bayar di layar mana pun untuk pesanan itu. Kursinya juga tidak dapat dipilih lagi, termasuk oleh pembeli yang sama (P1) |
| Jumlah yang dibayar berbeda | Menurut aturan bayar butir 6, status tetap `menunggu`. Tanpa Layar 7, pembeli akan melihat "Lanjutkan pembayaran" dan membayar dua kali. Tanda "diperiksa" karena itu didahulukan dari status |
| Sudah berhasil | Alamat pesanan selalu membuka tiket |

## 4. Aturan yang berlaku di semua layar

1. **Posisi.** Kepala layar menulis "Langkah 2 dari 3: Bayar". Langkah 1 adalah Pilih kursi, langkah 3 adalah Tiket. Posisi tetap sama setelah halaman dimuat ulang.
2. **Sisa waktu.** Dihitung dari batas waktu di server, bukan jam ponsel. Ditulis sebagai jam dan sisa menit, supaya pembeli tetap tahu batasnya saat berada di aplikasi bank. Waktu tidak diulang oleh muat ulang, kembali, atau percobaan kedua.
3. **Peringatan waktu.** Pada sisa 2 menit, kotak waktu berganti menjadi "Sisa 2 menit. Sesudah 19.10 WIB kursi dilepas", ditandai ikon dan teks, bukan hanya warna. Pembaca layar mengumumkan sisa 5, 2, dan 1 menit saja, bukan setiap detik.
4. **Batas waktu dan aksesibilitas.** Waktu tidak dapat diperpanjang pembeli. WCAG (*Web Content Accessibility Guidelines*) 2.2 kriteria 2.2.1 mengecualikan batas waktu yang esensial, dan penjelasannya memakai [contoh situs pembelian tiket](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable). Penjelasan yang sama meminta sebanyak mungkin langkah dikeluarkan dari bagian yang dibatasi waktu. Karena itu Layar 1 hanya meminta satu pilihan.
5. **Perubahan status** diumumkan ke pembaca layar, dan judul layar baru menerima fokus.
6. **Ukuran.** Target sentuh minimal 44 x 44. Di lebar 360 semuanya satu kolom dan tombol utama berada di bawah isi, tidak menutupi isi. Mulai lebar 1280, ringkasan pesanan pindah ke kolom kanan.
7. **Luring.** Layar tetap menampilkan isi terakhir dengan pita "Anda sedang luring. Status terakhir diperiksa pukul 19.06 WIB." Tombol yang butuh koneksi dinonaktifkan dengan keterangan, dan status diperiksa otomatis saat koneksi kembali.

## 5. Wireframe

`[[ ... ]]` tombol utama, `[ ... ]` tombol kedua, `_..._` tautan, `( )` pilihan. Huruf dalam kurung menunjuk ke catatan di bawah gambar.

### Layar 1. Pilih cara bayar

Tugas utama: memilih satu cara bayar dan melanjutkan.

```text
+------------------------------------------+
| < Pilih kursi          Tiket Pentas      |
| Langkah 2 dari 3: Bayar              (a) |
+------------------------------------------+
| Bayar sebelum 19.10 WIB                  |
| Sisa 8 menit 40 detik                (b) |
+------------------------------------------+
| Hujan di Serambi                         |
| Sabtu, 16 Januari 2027, 19.30 WIB        |
| Kursi C7, C8                         (c) |
|                                          |
| 2 tiket x Rp150.000          Rp300.000   |
| Biaya layanan                  Rp6.000   |
| Total                        Rp306.000   |
|                                          |
| Pilih cara bayar                     (d) |
| ( ) Transfer bank                        |
| ( ) Dompet digital                       |
|                                          |
| Anda akan membuka halaman penyedia       |
| pembayaran, lalu kembali ke sini.        |
|                                          |
| [[ Lanjut bayar Rp306.000 ]]         (e) |
| _Batalkan pesanan_                   (f) |
+------------------------------------------+
```

- (a) "Pilih kursi" kembali ke denah. Kursi tetap ditahan dan waktu tetap berjalan; denah menampilkan tautan "Lanjut bayar".
- (b) Lihat Bagian 4 butir 2 dan 3.
- (c) Paling banyak 6 tiket, jadi semua kursi ditulis tanpa dilipat. Judul pentas yang panjang turun baris, tidak dipotong.
- (d) Tidak ada pilihan bawaan. Kalau tombol diketuk tanpa pilihan, muncul di atas pilihan: "Pilih transfer bank atau dompet digital untuk melanjutkan", dan fokus pindah ke sana.
- (e) Jumlah di tombol sama persis dengan tagihan ke penyedia. Biaya layanan 2% (aturan bayar butir 2): 2% x 300.000 = 6.000.
- (f) Membuka Dialog A.

| State | Tampilan |
| --- | --- |
| Memuat | Kerangka ringkasan; tombol utama belum aktif |
| Berisi | Seperti gambar |
| Galat | "Halaman pembayaran belum dapat dibuka. Anda belum membayar. Coba lagi sebelum 19.10 WIB." Tombol: "Coba buka lagi". Kalimat "Anda belum membayar" hanya tampil kalau server memastikannya |
| Tanpa izin akses | "Pesanan ini tidak dapat dibuka dari akun atau perangkat ini." Tanpa rincian pesanan. Tombol: "Lihat pentas" (bentuk akses menunggu P5) |
| Luring | Bagian 4 butir 7 |
| Kosong | Tidak berlaku: pesanan selalu berisi minimal satu tiket |

### Layar 2. Halaman penyedia pembayaran

Bukan milik aplikasi, jadi tidak digambar. Yang dibutuhkan dari penyedia:

- nama "Tiket Pentas", nomor pesanan, dan total yang sama dengan Layar 1;
- batas bayar yang sama, 19.10 WIB, supaya pembayaran yang terlambat ditolak di sana, sebelum uang keluar;
- jalan kembali ke alamat pesanan, baik sesudah membayar maupun saat batal.

Solution Architect perlu memastikan penyedia mendukung ketiganya.

### Layar 3. Pembayaran belum selesai

Muncul saat pembeli kembali dan statusnya masih `menunggu`. Tugas utama: melanjutkan pembayaran yang sama.

```text
+------------------------------------------+
| Langkah 2 dari 3: Bayar                  |
+------------------------------------------+
| Kami belum menerima pembayaran Anda  (a) |
|                                          |
| Kursi C7, C8 ditahan sampai 19.10 WIB.   |
| Sisa 4 menit 12 detik                    |
|                                          |
| Sudah membayar? Jangan bayar lagi.   (b) |
| Halaman ini berubah sendiri saat         |
| pembayaran Anda kami terima.             |
|                                          |
| Hujan di Serambi        Total Rp306.000  |
| Pesanan TP-20481, transfer bank          |
|                                          |
| [[ Lanjutkan pembayaran ]]           (c) |
| [ Periksa status ]                       |
| _Batalkan pesanan_                   (d) |
+------------------------------------------+
```

- (a) Sebelum layar ini tampil, pembeli melihat "Memeriksa pembayaran Anda…" paling lama 5 detik (usulan, perlu dipastikan Solution Architect).
- (b) Ditaruh di atas tombol karena transfer yang baru saja dikirim dapat belum tercatat.
- (c) Membuka pembayaran yang sama, bukan membuat yang baru. Cara bayar tidak dapat diganti di sini (P6).
- (d) Membuka Dialog A. Pembatalan hanya berhasil kalau pembayaran di penyedia dapat ditutup lebih dahulu (P6).

| State | Tampilan |
| --- | --- |
| Memuat | "Memeriksa pembayaran Anda… Jangan membayar lagi." |
| Berisi | Seperti gambar |
| Galat | "Status pembayaran belum dapat diperiksa. Kalau Anda sudah membayar, jangan membayar lagi. Coba periksa lagi sebentar lagi." Hanya tombol "Periksa status"; tombol lanjutkan disembunyikan sampai status diketahui |
| Tanpa izin akses, luring | Sama dengan Layar 1 |
| Kosong | Tidak berlaku: layar selalu berisi satu pesanan |

### Layar 4. Menunggu kepastian

Status `belum-pasti`. Tugas utama: memahami bahwa pembeli cukup menunggu.

```text
+------------------------------------------+
| Langkah 2 dari 3: Bayar                  |
+------------------------------------------+
| Pembayaran Anda sedang dipastikan        |
|                                          |
| Jangan membayar lagi. Penyedia           |
| pembayaran belum memberi hasil akhir.    |
| Kursi C7, C8 tetap kami tahan.       (a) |
|                                          |
| Hasilnya paling lambat 19.23 WIB.    (b) |
| Terakhir diperiksa 19.09 WIB             |
|                                          |
| Hujan di Serambi        Total Rp306.000  |
| Pesanan TP-20481, transfer bank          |
|                                          |
| Anda boleh menutup halaman ini. Hasilnya |
| dapat dilihat di Tiket saya.         (c) |
|                                          |
| [[ Periksa status ]]                 (d) |
| _Buka Tiket saya_                        |
+------------------------------------------+
```

- (a) Bergantung pada P1. Kalau kursi tidak ditahan, kalimat ini harus dihapus.
- (b) 15 menit sejak hasil belum pasti pertama diterima; di contoh ini 19.08 WIB. Tidak memakai hitung mundur, karena pembeli tidak perlu melakukan apa pun.
- (c) Pemberitahuan di luar aplikasi belum ada di ruang lingkup (P7).
- (d) Status juga diperiksa otomatis. Tidak ada tombol bayar, ganti cara bayar, atau batalkan di layar ini.

| State | Tampilan |
| --- | --- |
| Memuat | Tombol menjadi "Memeriksa…"; isi lain tidak berubah |
| Berisi | Seperti gambar |
| Galat | "Status belum dapat diperiksa. Pesanan Anda tetap tersimpan. Jangan membayar lagi, dan coba periksa lagi sebentar lagi." |
| Lewat 19.23 WIB | Beralih ke Layar 7 (P2) |
| Tanpa izin akses, luring | Sama dengan Layar 1 |
| Kosong | Tidak berlaku: layar selalu berisi satu pesanan |

### Layar 5. Tiket

Status `berhasil`. Tugas utama: melihat tiket. Tiket langsung tampil, tanpa halaman "berhasil" yang harus dilewati.

```text
+------------------------------------------+
| Langkah 3 dari 3: Tiket              (a) |
+------------------------------------------+
| Pembayaran berhasil. Kursi C7 dan C8     |
| menjadi milik Anda.                  (a) |
+------------------------------------------+
| Hujan di Serambi                         |
| Sabtu, 16 Januari 2027, 19.30 WIB        |
| Gedung Contoh, Aula Utama                |
|                                          |
| Tiket 1 dari 2                 Kursi C7  |
| [ bukti masuk, bentuknya menunggu P5 ]   |
|                                          |
| Tiket 2 dari 2                 Kursi C8  |
| [ bukti masuk, bentuknya menunggu P5 ]   |
|                                          |
| Pesanan TP-20481      Dibayar Rp306.000  |
|                                          |
| [[ Buka Tiket saya ]]                (b) |
+------------------------------------------+
```

- (a) Hanya tampil saat pertama kali. Kalau dibuka lagi dari Tiket saya, kepala layarnya "Tiket Anda", tanpa langkah dan tanpa pesan berhasil, dan tombol (b) menjadi tautan kembali.
- (b) Menunjukkan tempat tiket dapat dibuka lagi (AC 6).
- Pemberitahuan kedua dengan status yang sama dari penyedia tidak mengubah apa pun di layar (aturan bayar butir 5).

| State | Tampilan |
| --- | --- |
| Memuat | "Pembayaran berhasil. Menyiapkan tiket Anda…" |
| Berisi | Seperti gambar; 1 sampai 6 tiket berurutan ke bawah |
| Galat | "Pembayaran Anda sudah diterima, tetapi tiket belum dapat ditampilkan. Jangan membayar lagi. Muat ulang halaman ini." Tombol: "Muat ulang tiket" |
| Luring | Tiket yang pernah dibuka tetap tampil, karena sinyal di gedung dapat lemah. Perlu dipastikan Solution Architect |
| Tanpa izin akses | Sama dengan Layar 1; isi tiket tidak tampil sama sekali |
| Kosong | Tidak berlaku: pesanan yang berhasil selalu punya tiket |

### Layar 6. Pembayaran tidak berhasil

Status `gagal`. Tugas utama: mencoba lagi, atau memilih kursi lagi kalau waktunya habis.

```text
Varian A: waktu masih ada                     Varian B: waktu habis
+------------------------------------------+  +------------------------------------------+
| Langkah 2 dari 3: Bayar                  |  | Langkah 2 dari 3: Bayar                  |
+------------------------------------------+  +------------------------------------------+
| Pembayaran tidak berhasil                |  | Pembayaran tidak berhasil                |
|                                          |  |                                          |
| Tiket belum terbit. Kursi C7, C8 masih   |  | Tiket tidak terbit, dan kursi C7, C8     |
| ditahan sampai 19.10 WIB.                |  | sudah dilepas karena waktunya habis.     |
| Sisa 3 menit 5 detik                     |  |                                          |
|                                          |  | Hujan di Serambi                         |
| Anda dapat mencoba lagi dengan cara      |  | Pesanan TP-20481                         |
| bayar yang sama atau yang lain.          |  |                                          |
|                                          |  |                                          |
| [[ Pilih cara bayar lagi ]]          (a) |  | [[ Pilih kursi lagi ]]               (b) |
| _Batalkan pesanan_                       |  |                                          |
+------------------------------------------+  +------------------------------------------+
```

- (a) Kembali ke Layar 1 dengan sisa waktu yang sama (P4).
- (b) Membuka denah pentas yang sama. Kursi lama dapat dipilih lagi hanya kalau masih kosong.
- Layar ini sengaja tidak menulis "uang Anda tidak terpotong", karena aplikasi tidak dapat memastikannya. Kalau penyedia dapat memastikannya, tambahkan kalimat itu.
- Alasan gagal dari penyedia hanya ditampilkan kalau dapat ditulis tanpa istilah teknis, misalnya "Saldo dompet digital Anda tidak cukup."

| State | Tampilan |
| --- | --- |
| Berisi | Varian A atau B. Varian A berganti sendiri menjadi B saat waktu habis |
| Memuat | Tombol menjadi "Membuka…" |
| Galat | Kalau sisa waktu tidak dapat dibaca: "Sisa waktu belum dapat diperiksa. Coba lagi." Tombol: "Periksa lagi" |
| Tanpa izin akses, luring | Sama dengan Layar 1 |
| Kosong | Tidak berlaku: layar selalu berisi satu pesanan |

### Layar 7. Pembayaran sedang diperiksa

Untuk jumlah yang berbeda dan hasil yang lewat 15 menit. Teksnya sementara sampai P2 dan P3 dijawab.

```text
+------------------------------------------+
| Langkah 2 dari 3: Bayar                  |
+------------------------------------------+
| Pembayaran Anda sedang kami periksa      |
|                                          |
| Jangan membayar lagi.                    |
|                                          |
| Yang kami terima           Rp300.000 (a) |
| Total tagihan              Rp306.000     |
|                                          |
| Tiket belum terbit sampai pemeriksaan    |
| selesai.                                 |
| [ lama pemeriksaan dan nasib kursi: P3 ] |
|                                          |
| Simpan nomor pesanan ini: TP-20481       |
|                                          |
| [[ Hubungi petugas ]]                (b) |
| [ Periksa status ]                       |
+------------------------------------------+
```

- (a) Dua baris jumlah hanya tampil kalau jumlahnya berbeda. Untuk hasil yang lewat 15 menit, gantinya: "Penyedia pembayaran belum memberi hasil akhir."
- (b) Saluran bantuan belum disebut di bahan (P3). Tanpa saluran itu, layar ini buntu bagi pembeli.

| State | Tampilan |
| --- | --- |
| Berisi | Seperti gambar |
| Memuat, galat | Sama dengan Layar 4 |
| Tanpa izin akses, luring | Sama dengan Layar 1 |
| Kosong | Tidak berlaku: layar selalu berisi satu pesanan |

### Layar 8. Waktu habis

Tugas utama: memilih kursi lagi.

```text
+------------------------------------------+
| Langkah 2 dari 3: Bayar                  |
+------------------------------------------+
| Waktu membayar sudah habis               |
|                                          |
| Kursi C7, C8 dilepas pukul 19.10 WIB.    |
| Kami tidak menerima pembayaran untuk     |
| pesanan ini.                         (a) |
|                                          |
| Hujan di Serambi                         |
| Sabtu, 16 Januari 2027, 19.30 WIB        |
|                                          |
| [[ Pilih kursi lagi ]]                   |
+------------------------------------------+
```

- (a) Hanya tampil sesudah penyedia memastikannya. Selama belum pasti, yang tampil: "Waktu habis. Memeriksa apakah pembayaran Anda sudah masuk… Jangan membayar lagi."
- Kalau waktu habis saat Layar 1 terbuka, layar berganti sendiri dan perubahannya diumumkan. Pembayaran tepat pada menit ke-10 masih diterima (aturan bayar butir 3).

| State | Tampilan |
| --- | --- |
| Berisi | Seperti gambar |
| Memuat | Kalimat pemeriksaan pada catatan (a) |
| Galat | Sama dengan galat Layar 3 |
| Tanpa izin akses, luring | Sama dengan Layar 1 |
| Kosong | Tidak berlaku: layar selalu berisi satu pesanan |

### Layar 9. Tiket saya

Tugas utama: membuka tiket yang sudah dibeli (AC 6). Dapat dibuka dari menu utama.

```text
+------------------------------------------+
| Tiket saya                               |
+------------------------------------------+
| Menunggu kepastian pembayaran        (a) |
|  Hujan di Serambi, kursi C7, C8          |
|  Jangan membayar lagi     _Lihat status_ |
+------------------------------------------+
| Akan datang                              |
|  Sabtu, 23 Januari 2027, 19.30 WIB       |
|  Suara dari Loteng, 1 tiket              |
|  [[ Buka tiket ]]                    (b) |
+------------------------------------------+
| _Lihat tiket yang sudah lewat_       (c) |
+------------------------------------------+
```

- (a) Hanya ada kalau pesanan berstatus `belum-pasti` atau sedang diperiksa. Ditaruh paling atas karena paling mencemaskan.
- (b) Tombol utama hanya pada tiket terdekat. Tiket lain memakai tautan "Buka tiket".
- (c) Kalau isinya lebih dari 10, daftar dibagi per 10 tiket.

| State | Tampilan |
| --- | --- |
| Kosong | "Anda belum punya tiket. Tiket muncul di sini sesudah pembayaran berhasil." Tombol: "Lihat pentas" |
| Memuat | Kerangka daftar |
| Berisi | Seperti gambar |
| Galat | "Tiket Anda belum dapat dimuat. Tiket yang sudah dibayar tetap tersimpan." Tombol: "Muat ulang" |
| Tanpa izin akses | Menunggu P5 |
| Luring | Tiket yang pernah dibuka tetap tampil |

### Dialog A. Batalkan pesanan

Pembatalan sebelum membayar termasuk ruang lingkup versi pertama.

```text
+------------------------------------------+
| Batalkan pesanan ini?                    |
|                                          |
| Kursi C7 dan C8 langsung dilepas dan     |
| dapat dibeli orang lain.                 |
|                                          |
| [[ Tetap pesan ]]                        |
| [ Batalkan pesanan ]                     |
+------------------------------------------+
```

Status diperiksa lagi sebelum pembatalan dijalankan. Kalau pembayaran ternyata sudah masuk atau belum pasti, dialog ditutup dan layar yang sesuai tampil dengan pesan "Pesanan tidak dibatalkan karena pembayaran Anda sedang diproses."

## 6. Cakupan acceptance criteria

| AC | Dipenuhi di |
| --- | --- |
| 1. Kursi ditahan 10 menit, lalu dilepas | Layar 1, 3, 6, 8; pengecualiannya menunggu P1 |
| 2. Transfer bank atau dompet digital | Layar 1 |
| 3. Bayar di penyedia, lalu kembali | Layar 2, pemeriksaan status, Layar 3 |
| 4. Berhasil, gagal, atau belum pasti | Layar 5, 6, 4 |
| 5. Tidak membayar dua kali | Bagian 3 |
| 6. Tiket tampil dan dapat dibuka lagi | Layar 5 dan 9 |

## 7. Pertanyaan lain

Wireframe tetap dapat dibaca dengan jawaban sementara di kolom ketiga.

| No. | Pertanyaan | Jawaban sementara | Untuk |
| --- | --- | --- | --- |
| P5 | Bagaimana pembeli dikenali saat membuka tiket lagi, dengan akun atau tautan pribadi? Apa bentuk bukti masuknya? | Ada halaman "Tiket saya"; bukti masuk dikosongkan | Product Manager, Security & Privacy Engineer |
| P6 | Dapatkah pembayaran yang sudah dibuka di penyedia ditutup? Ini syarat untuk membatalkan pesanan dan mengganti cara bayar di Layar 3. Status apa yang dipakai untuk pesanan yang dibatalkan? Aturan bayar butir 4 tidak menyebutnya | Dapat ditutup untuk pembatalan; cara bayar tidak dapat diganti di Layar 3 | Solution Architect, Product Manager |
| P7 | Apakah pembeli yang menutup halaman saat belum pasti perlu diberi tahu hasilnya di luar aplikasi? | Tidak; pembeli membuka "Tiket saya" | Product Manager |

## 8. Yang belum dikerjakan

- Review oleh QA Engineer, Security & Privacy Engineer, dan Product Manager, serta kritik desain oleh UI Designer. Saya pembuatnya, jadi tidak menilai dokumen ini sendiri.
- Prototipe yang dapat diklik dan walkthrough per peran. Tanpa walkthrough, belum terbukti bahwa alurnya bebas dari kebuntuan.
- Kontras, fokus, dan tampilan di lebar 360, 768, 1280, dan 1440. Semuanya baru dapat diperiksa setelah arah desain dan prototipe ada.
- Baris US-05 di matriks keterlacakan dan daftar dokumen. Keduanya milik Technical Writer & Documentation Manager.
