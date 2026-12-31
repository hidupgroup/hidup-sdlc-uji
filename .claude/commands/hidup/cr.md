---
description: Membuat dan memproses change request atas hasil kerja yang sudah disetujui di gerbang
argument-hint: <deskripsi perubahan dan sumbernya>
---

# /hidup:cr

Change request: **$ARGUMENTS**

## Langkah

1. Muat skill `dokumentasi` dan `protokol-review`. Baca `.claude/tools/alur-agent.md` dan ikuti untuk setiap pemanggilan agent (`<plugin>` = `.claude`, `<data>` = `$HOME/.claude/hidup-data`).
   - **Tugas pembuat** di command ini berarti: di repositori proyek, satu sesi cloud tersendiri, dimulai manusia dengan prompt yang kamu siapkan, yang hasilnya digabungkan dengan `git merge --no-ff` (alur agent Bagian G1 dan G2); di `hidup-sdlc`, sesi utama yang mengerjakannya sendiri (Bagian A). Agent yang dipanggil di dalam sesi selalu `MODE: REVIEW` dan tidak mengubah file, jadi `periksa-gabung.mjs --merge` tidak dipakai.
2. Mulai tugas pembuat `product-manager` untuk mencatat permintaan memakai template `change-request.md` di `docs/perubahan/CR-NNN-<slug>.md`, dengan nomor berikutnya yang belum dipakai.
3. Panggil `business-analyst` dan `solution-architect` secara paralel (`MODE: REVIEW`) untuk menganalisis dampak terhadap dokumen, kode, data, keamanan, biaya, dan jadwal. Libatkan `security-privacy-engineer` apabila perubahan termasuk urusan keamanan (autentikasi, otorisasi, data pribadi, rahasia dan kredensial, pembayaran, atau dependensi yang memiliki kerentanan), dan untuk setiap perubahan pada proyek Critical.
4. Panggil `solution-architect` (`MODE: REVIEW`) untuk menetapkan jenis perubahan beserta pemicu Major yang tersentuh. Hasil langkah 3 dan 4 berupa teks; mulai tugas pembuat `product-manager` untuk memasukkannya ke file change request. Lalu jalankan review menurut `/hidup:review`.
5. Persetujuan: Delivery PM untuk Patch; **Pemilik proyek untuk Minor dan Major**. Minta keputusan Pemilik proyek apabila diperlukan. Sesi utama mencatat keputusannya di `docs/keputusan/log-keputusan.md`. Jangan menganggap diam sebagai persetujuan.
6. Setelah disetujui, perubahan dikerjakan sebagai tugas pembuat oleh peran pemilik filenya. Sesudah itu mulai tugas pembuat `technical-writer` untuk menaikkan versi semua dokumen terkait dan memperbarui matriks keterlacakan.
