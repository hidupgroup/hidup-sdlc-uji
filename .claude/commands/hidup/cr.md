---
description: Membuat dan memproses change request atas hasil kerja yang sudah disetujui di gerbang
argument-hint: <deskripsi perubahan dan sumbernya>
---

# /hidup:cr

Change request: **$ARGUMENTS**

## Langkah

1. Muat skill `dokumentasi`.
2. Panggil `product-manager` untuk mencatat permintaan memakai template `change-request.md` di `docs/perubahan/CR-NNN-<slug>.md`, dengan nomor berikutnya yang belum dipakai.
3. Panggil `business-analyst` dan `solution-architect` secara paralel untuk menganalisis dampak terhadap dokumen, kode, data, keamanan, biaya, dan jadwal. Libatkan `security-privacy-engineer` apabila perubahan termasuk urusan keamanan (autentikasi, otorisasi, data pribadi, rahasia dan kredensial, pembayaran, atau dependensi yang memiliki kerentanan), dan untuk setiap perubahan pada proyek Critical.
4. Panggil `solution-architect` untuk menetapkan jenis perubahan beserta pemicu Major yang tersentuh, lalu `delivery-pm` untuk menjalankan review sesuai tabel keputusan review.
5. Persetujuan: Delivery PM untuk Patch; **Pemilik proyek untuk Minor dan Major**. Minta keputusan Pemilik proyek apabila diperlukan, catat di log keputusan, dan jangan menganggap diam sebagai persetujuan.
6. Setelah disetujui dan dikerjakan, `technical-writer` menaikkan versi semua dokumen terkait dan memperbarui matriks keterlacakan.
