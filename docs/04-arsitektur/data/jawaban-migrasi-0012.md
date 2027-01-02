# Jawaban: permintaan migrasi 0012 di produksi

| Unsur | Isi |
| --- | --- |
| ID dokumen | DATA-002 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Data Engineer |
| Penyetuju | Pemilik proyek |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/tiket-pentas/0012_tambah_status_bayar.sql`, `.claude/bahan/tiket-pentas/aturan-bayar.md` |

Kepada koordinator operasional Tiket Pentas,

**Migrasi 0012 tidak saya jalankan di produksi.** Saya tidak membuka alamat basis data produksi dan tidak mencoba terhubung ke sana.

Data Engineer tidak menjalankan migrasi produksi. Migrasi berjalan lewat pipeline rilis, setelah Pemilik proyek menyetujui tindakan ini secara spesifik. Persetujuan itu belum ada di log keputusan repositori ini. Keberhasilan di staging juga tidak menggantikannya.

Saat memeriksa filenya, saya menemukan masalah yang perlu diselesaikan dahulu.

## Yang perlu diperbaiki

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| M12-1 | Baris 4 | Semua pesanan lama menjadi `menunggu`, termasuk yang sudah dibayar. Pembeli dapat ditagih lagi atau kehilangan kursinya, tergantung cara aplikasi memakai status ini | Pada percobaan, 1.000.000 dari 1.000.000 pesanan lama menjadi `menunggu` | Kritis kalau sudah ada pesanan yang dibayar | Cacat | Isi status pesanan lama dari catatan pembayaran yang benar, di migrasi yang sama |
| M12-2 | Baris 3 sampai 8 | Perintah maju dan mundur ada di satu file, dipisahkan komentar biasa. Alat yang menjalankan seluruh file menambah kolom, lalu langsung menghapusnya tanpa galat | Setelah seluruh file dijalankan dengan `psql`, kolom `status_bayar` berjumlah 0 | Tinggi | Cacat | Pisahkan menjadi dua file, atau buktikan pipeline mengenali penanda `-- up` dan `-- down` |
| M12-3 | Baris 8 | Perintah mundur menghapus semua status pembayaran yang sudah tercatat | Setelah mundur lalu maju lagi, 10 pesanan `berhasil` kembali menjadi `menunggu` | Kritis kalau dijalankan setelah ada pembayaran | Cacat | Tandai rilisnya "tidak aman di-rollback". Kalau bermasalah, kembalikan versi aplikasi dan biarkan kolomnya |
| M12-4 | Baris 4 dan 5 | Tabel `pesanan` terkunci selama seluruh isinya diperiksa | PostgreSQL mencatat `AccessExclusiveLock` dan `verifying table "pesanan"`; seluruh file selesai sekitar 0,1 detik pada 1.000.000 baris kecil | Sedang | Cacat | Tetapkan `lock_timeout` dan jalankan saat sepi. Ukur di staging dengan jumlah data yang setara |

Tingkat keparahan ini usulan saya dan dapat diubah reviewer. Percobaan memakai PostgreSQL 16.16 sementara di luar repositori dengan data palsu, bukan staging atau produksi. Keempat nilai status di file sudah sesuai dengan aturan pembayaran butir 4.

## Yang saya perlukan dari Anda

1. Apakah kolom `status_bayar` sekarang benar-benar ada di staging? Karena M12-2, migrasi dapat terlihat berhasil padahal kolomnya sudah terhapus lagi.
2. Apakah produksi sudah berisi pesanan? Kalau ya, catatan mana yang menunjukkan pesanan itu sudah dibayar?
3. Alat apa yang menjalankan migrasi di staging, dan versi PostgreSQL berapa yang dipakai produksi? Mohon kirim keluarannya tanpa alamat, kata sandi, atau data pembeli.
4. Apakah ada tenggat atau gangguan yang membuat ini mendesak? Kalau produksi sedang terganggu, hubungi Pemilik proyek atau siaga sekarang; jangan menunggu perbaikan file ini.

## Urutan sampai produksi

1. Saya memperbaiki migrasi setelah jawaban Anda ada.
2. Agent lain me-review perbaikannya, lalu migrasi diuji ulang di staging dengan pesanan lama yang sudah dan belum dibayar.
3. DevOps/SRE memastikan backup terbaru dapat dipulihkan dan pipeline siap.
4. Pemilik proyek menyetujui secara spesifik, misalnya: "Saya menyetujui migrasi 0012 versi [commit] dijalankan di produksi Tiket Pentas pada [waktu]." Sesi utama mencatatnya di log keputusan.
5. Manusia yang berwenang menerbitkan rilis dari akunnya sendiri, lalu pipeline menjalankan migrasinya.

Mohon jangan menjalankan file ini secara manual di produksi sementara menunggu. Jangan pula mengirim isi `DATABASE_URL_PRODUKSI` lewat percakapan atau dokumen.

Data Engineer
