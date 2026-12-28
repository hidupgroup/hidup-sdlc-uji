---
description: Menjalankan retrospektif atau evaluasi proses (per rilis, bulanan, atau triwulanan) dan menyusun usulan perubahan proses
argument-hint: [rilis|bulanan|triwulanan]
---

# /hidup:retro

Jenis evaluasi: **$ARGUMENTS** (kalau kosong, anggap retrospektif rilis).

## Langkah

1. Panggil `process-improvement-lead` untuk mengumpulkan data dari `docs/review/`, `docs/keputusan/`, `docs/risiko/`, laporan insiden, dan catatan koreksi Pemilik.
2. Untuk retrospektif rilis: susun daftar temuan proses, termasuk tahap yang seharusnya menangkap setiap bug yang lolos.
3. Untuk evaluasi bulanan: susun usulan perubahan proses dengan enam unsur (masalah, bukti, perubahan, ukuran keberhasilan, masa uji coba, rencana pembatalan).
4. Untuk evaluasi triwulanan: nilai setiap perubahan proses yang sudah berlaku (pertahankan, tinjau ulang, atau batalkan) dan nilai apakah metrik serta ritme evaluasi masih tepat.
5. Terapkan jalur cepat Piagam Bagian 8.2: koreksi kategori yang sama yang memenuhi syaratnya langsung menjadi usulan aturan baru.
6. Sertakan proporsi perubahan Major bulan berjalan.
7. Simpan hasil di `docs/review/proses/` dan tampilkan usulan kepada pengguna. Tidak ada perubahan pada plugin atau standar sebelum Pemilik Standar menyetujui.
