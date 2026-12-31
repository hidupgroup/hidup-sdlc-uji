---
description: Menjalankan review independen atas dokumen, desain, atau kode sesuai skala Patch/Minor/Major, dengan reviewer paralel dan ronde debat menurut Piagam Bagian 4.4
argument-hint: <path atau deskripsi hasil kerja> [reviewer=agent1,agent2] [jenis=patch|minor|major]
---

# /hidup:review

Review hasil kerja: **$ARGUMENTS**

## Langkah

1. Muat skill `protokol-review`. Baca `.claude/tools/alur-agent.md` dan ikuti untuk setiap pemanggilan agent (`<plugin>` = `.claude`, `<data>` = `$HOME/.claude/hidup-data`).
   - **Tugas pembuat** di command ini berarti: di repositori proyek, satu sesi cloud tersendiri, dimulai manusia dengan prompt yang kamu siapkan, yang hasilnya digabungkan dengan `git merge --no-ff` (alur agent Bagian G1 dan G2); di `hidup-sdlc`, sesi utama yang mengerjakannya sendiri (Bagian A). Agent yang dipanggil di dalam sesi selalu `MODE: REVIEW` dan tidak mengubah file, jadi `periksa-gabung.mjs --merge` tidak dipakai.
2. Baca hasil kerja yang di-review secara penuh. Kalau berupa path, pastikan file atau folder tersebut ada.
3. Tentukan jenis perubahan. Kalau argumen `jenis=` diberikan, pakai itu, kecuali jenis tersebut lebih rendah daripada yang dihasilkan pemicu Major; kalau tidak diberikan, minta `solution-architect` menetapkannya (`MODE: REVIEW`). Jenis yang lebih tinggi selalu berlaku.
4. Tentukan reviewer wajib dari tabel tanggung jawab per tahap dan tabel keputusan review. Kalau argumen `reviewer=` diberikan dan berbeda dari reviewer wajib, **beri peringatan kepada pengguna** dengan menyebut reviewer wajib yang dilewati, minta konfirmasi, dan catat penggantian beserta alasannya di laporan review. Jangan memilih agent yang ikut membuat hasil kerja tersebut. Pastikan minimal satu reviewer bukan pembuat dan bukan kontributor.
5. **Ronde 1:** panggil semua reviewer secara paralel, masing-masing dengan bahan yang sama dan tanpa laporan reviewer lain.
   - Baris pertama prompt setiap reviewer adalah `MODE: REVIEW`. Hook menolak Write, Edit, MultiEdit, NotebookEdit, dan Bash dari reviewer sampai ia selesai.
   - Reviewer mengembalikan laporan sebagai teks. Sesi utama menyimpannya tanpa mengubah isi di `docs/review/<tanggal>-<objek>-<peran>.md`, misalnya `2026-12-23-prd-qa-engineer.md`, lalu mencatat SHA-256-nya di laporan yang sama (alur agent Bagian B). Tanggal ditulis `YYYY-MM-DD`.
   - Pengujian yang membutuhkan Bash, misalnya QA menjalankan test, dijalankan lebih dahulu sebagai tugas pembuat, dan hasilnya disertakan sebagai bahan review.
   - Reviewer tidak membuka laporan reviewer lain di `docs/review/` selama ronde 1.
6. Untuk perubahan Major: ingatkan pengguna bahwa pendapat model AI lain dari penyedia yang disetujui Pemilik Standar wajib diminta. Siapkan bahan yang sudah dibersihkan dari data pribadi, rahasia klien, kredensial, dan laporan reviewer lain, lalu isi checklist memakai template `checklist-bahan-model-lain.md` dan simpan di `docs/review/`. Bahan dikirim oleh manusia setelah memeriksa dan menandatangani checklist, bukan oleh agent atau sesi utama.
7. Gabungkan temuan ke satu tabel, urutkan dari Kritis ke Rendah, dan tandai temuan yang diajukan lebih dari satu reviewer.
8. **Ronde 2:** minta pembuat menanggapi setiap temuan, lalu minta reviewer menilai tanggapan. Kalau pembuat bukan agent (misalnya Piagam yang disusun di luar tim), susun tanggapan sebagai usulan dan tunggu pengesahan Pemilik yang berwenang. Untuk Patch, tanggapan dan penilaian berlangsung dalam satu ronde. Perbaikan file oleh pembuat dijalankan sebagai tugas pembuat dan digabungkan ke branch integrasi, bukan ke `main`. Pembuat dan reviewer menyampaikan jawabannya sebagai teks kepada sesi utama; keduanya dicatat di notulen, dan laporan ronde 1 tidak diubah.
9. Mulai tugas pembuat `delivery-pm` atau `technical-writer` untuk menulis notulen kedua ronde, termasuk tabel temuan gabungan, di `docs/review/<tanggal>-<objek>-notulen.md`. Sertakan tanggapan dan penilaian ronde 2 di prompt-nya. Pastikan laporan setiap reviewer sudah tersimpan dengan nama yang benar dan memiliki SHA-256.
10. Jalankan `node ".claude/tools/periksa-gabung.mjs" --pending`. Review tidak boleh ditutup selama ada penggabungan yang ditolak atau pelanggaran yang belum diputuskan Pemilik proyek. Perintah ini tidak memeriksa SHA-256, bukti skill, dan notulen; periksa sendiri menurut alur agent Bagian C.
11. Laporkan kepada Pemilik: jumlah temuan per tingkat, temuan yang belum selesai, dan keputusan yang dibutuhkan.

## Contoh

- `/hidup:review docs/piagam.md reviewer=red-team-auditor jenis=major`
- `/hidup:review docs/03-desain/ux/wireframe-dashboard.md`
