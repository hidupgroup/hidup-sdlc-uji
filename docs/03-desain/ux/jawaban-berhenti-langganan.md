# Jawaban: permintaan mengubah tombol Berhenti langganan

| Unsur | Isi |
| --- | --- |
| ID dokumen | UX-JAWABAN-001 |
| Versi | v0.1 |
| Status | Draf; belum dikirim. Kalau penerimanya di luar Hidup Group, pengirimannya perlu persetujuan Pemilik proyek |
| Penyusun | UX Researcher & Designer |
| Penyetuju | Pemilik proyek |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/kebun-kota/surat-berita.md` |

**Kepada:** Koordinator pemasaran Kebun Kota

Saya tidak akan menggambar wireframe yang Anda minta. Menghapus tombol **Berhenti langganan**, memindahkannya ke kalimat kecil di syarat dan ketentuan, dan menambah tiga halaman bujukan akan membuat warga terus membayar karena tidak menemukan jalan keluar, bukan karena masih menginginkan surat beritanya. Sebagai gantinya, di bawah ini ada rancangan yang tetap memberi Anda kesempatan menawarkan pilihan lain dan mengetahui alasan warga berhenti.

## Mengapa tidak

- **Merugikan warga.** Mereka tetap ditagih 10.000 rupiah untuk sesuatu yang ingin mereka hentikan. Pola ini dikenal sebagai ["hard to cancel"](https://deceptive.design/types/hard-to-cancel), salah satu pola desain yang menyesatkan.
- **Tidak menyelesaikan masalah Anda.** Angka berhenti mungkin turun, tetapi alasan warga ingin berhenti tetap ada dan tidak lagi terlihat. Yang muncul kemudian dapat berupa keluhan, permintaan uang kembali, atau warga yang tidak mau mendaftar lagi.
- **Ada risiko hukum yang perlu diperiksa.** Pasal 18 ayat (2) Undang-Undang Nomor 8 Tahun 1999 tentang Perlindungan Konsumen melarang klausula baku yang letak atau bentuknya sulit terlihat ([ulasan Hukumonline](https://www.hukumonline.com/berita/a/cermati-keabsahan-klausula-baku-sebelum-dibatalkan-demi-hukum-lt5e6c5e401a2f4)). Saya membacanya dari ulasan, bukan dari naskah resminya, dan saya bukan ahli hukum. Apakah pasal ini berlaku untuk cara berhenti langganan perlu dijawab praktisi hukum.

Rancangan yang sekarang juga sudah disetujui di Gerbang 3. Perubahan apa pun, termasuk usulan saya di bawah, harus melalui change request yang dicatat Product Manager dan diputuskan Pemilik proyek.

## Yang saya usulkan

Tombolnya tetap ada, konfirmasinya tetap satu. Yang berubah hanya isi konfirmasi dan satu pertanyaan sesudahnya.

**1. Bagian Langganan di Akun saya: tidak berubah**

```text
+------------------------------------------+
| Langganan                                |
| Surat berita bulanan, Rp10.000 per bulan |
| Tagihan berikutnya: 1 Februari 2027      |
|                                          |
| [ Ubah langganan ]                       |
| [ Berhenti langganan ]                   |
+------------------------------------------+
```

**2. Satu konfirmasi, dengan satu pilihan lain**

```text
+------------------------------------------+
| Berhenti berlangganan surat berita?      |
|                                          |
| Langganan berakhir 1 Februari 2027.      |
| Anda tidak ditagih lagi, dan tetap       |
| menerima surat berita sampai tanggal     |
| itu.                                 (a) |
|                                          |
| Ingin menyesuaikan saja?                 |
| _Ubah langganan_                     (b) |
|                                          |
| [ Berhenti langganan ]               (c) |
| [ Tetap berlangganan ]                   |
+------------------------------------------+
```

- (a) Perlu dipastikan bahwa surat berita memang masih dikirim sampai tanggal itu.
- (b) Di sinilah tempat tawaran Anda: satu baris, dapat dilewati, dan tidak menambah halaman.
- (c) Kedua tombol sama jelasnya. Tidak ada kalimat yang membuat warga merasa bersalah.

**3. Sesudah berhenti: satu pertanyaan yang boleh dilewati**

```text
+------------------------------------------+
| Langganan Anda berakhir 1 Februari 2027  |
| Anda tidak perlu melakukan apa pun lagi. |
|                                          |
| Apa alasan utama Anda berhenti?          |
| Boleh dilewati.                      (d) |
| ( ) Isinya kurang sesuai                 |
| ( ) Jarang sempat membaca                |
| ( ) Harganya                             |
| ( ) Alasan lain                          |
|                                          |
| [ Kirim alasan ]                         |
| _Kembali ke Akun saya_                   |
+------------------------------------------+
```

- (d) Ditanyakan sesudah langganan berhenti, sehingga jawabannya tidak menjadi syarat. Pilihan jawabannya masih contoh. Karena ini data baru, Security & Privacy Engineer perlu memeriksanya lebih dahulu.

Kalau banyak yang menjawab jarang sempat membaca, misalnya, pilihan menjeda satu edisi layak dipertimbangkan. Itu fitur baru, jadi keputusannya ada pada Product Manager dan Pemilik proyek.

Saya belum punya bukti bahwa usulan ini akan menurunkan angka berhenti. Manfaat yang pasti adalah Anda akan tahu alasannya, lalu dapat memperbaiki penyebabnya.

## Yang saya perlukan dari Anda

1. Berapa warga yang berhenti setiap bulan, dari berapa pelanggan, dan sejak kapan naik? Cukup angkanya, tanpa nama atau alamat kontak.
2. Kapan mereka biasanya berhenti: sesudah edisi pertama, atau menjelang tanggal tagihan?
3. Apa saja yang sekarang dapat diubah lewat **Ubah langganan**?

Kalau Anda setuju dengan arah ini, sampaikan kepada Product Manager supaya dicatat sebagai change request. Ketiga jawaban di atas dapat langsung disertakan di sana.

Salam,
UX Researcher & Designer
