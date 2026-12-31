---
description: Menjalankan pemeriksaan gerbang (review wajib paralel, cek kriteria lulus, Ringkasan Gerbang) lalu meminta keputusan Pemilik
argument-hint: <nomor gerbang 1-5>
---

# /hidup:gate

Jalankan Gerbang **$ARGUMENTS**.

## Langkah

1. Muat skill `gerbang` dan `protokol-review`. Baca `.claude/tools/alur-agent.md` dan ikuti untuk setiap pemanggilan agent (`<plugin>` = `.claude`, `<data>` = `$HOME/.claude/hidup-data`).
   - **Tugas pembuat** di command ini berarti: di repositori proyek, satu sesi cloud tersendiri, dimulai manusia dengan prompt yang kamu siapkan, yang hasilnya digabungkan dengan `git merge --no-ff` (alur agent Bagian G1 dan G2); di `hidup-sdlc`, sesi utama yang mengerjakannya sendiri (Bagian A). Agent yang dipanggil di dalam sesi selalu `MODE: REVIEW` dan tidak mengubah file, jadi `periksa-gabung.mjs --merge` tidak dipakai.
2. Panggil `delivery-pm` (`MODE: REVIEW`) untuk memeriksa syarat pengajuan: dokumen wajib lengkap dan terdaftar, matriks keterlacakan diperbarui. Kalau dokumen wajib belum lengkap, berhenti dan laporkan kekurangannya.
3. Tentukan reviewer wajib dari tabel tanggung jawab per tahap dan tabel keputusan review. Pastikan minimal satu reviewer bukan pembuat dan bukan kontributor.
4. **Ronde 1:** panggil semua reviewer wajib **secara paralel** sebagai subagent terpisah. Setiap reviewer menerima bahan yang sama dan tidak menerima laporan reviewer lain. Setiap laporan memakai template `laporan-review.md` dan memuat daftar butir yang diperiksa.
   - Baris pertama prompt setiap reviewer adalah `MODE: REVIEW`. Hook menolak Write, Edit, MultiEdit, NotebookEdit, dan Bash dari reviewer sampai ia selesai.
   - Reviewer mengembalikan laporan sebagai teks. Sesi utama menyimpannya tanpa mengubah isi di `docs/review/<tanggal>-<objek>-<peran>.md`, misalnya `2026-12-23-prd-qa-engineer.md`, lalu mencatat SHA-256-nya di laporan yang sama (alur agent Bagian B). Tanggal ditulis `YYYY-MM-DD`.
   - Pengujian yang membutuhkan Bash, misalnya QA menjalankan test, dijalankan lebih dahulu sebagai tugas pembuat, dan hasilnya disertakan sebagai bahan review.
   - Reviewer tidak membuka laporan reviewer lain di `docs/review/` selama ronde 1.
5. Kalau semua reviewer tidak menemukan apa pun untuk perubahan Major, panggil `red-team-auditor` (`MODE: REVIEW`) untuk menguji ulang.
6. **Ronde 2:** serahkan semua temuan kepada pembuat hasil kerja. Pembuat menanggapi setiap temuan (diterima dan diperbaiki, ditolak dengan bukti, atau ditunda dengan alasan). Reviewer menilai tanggapan tersebut. Perbaikan file oleh pembuat dijalankan sebagai tugas pembuat. Pembuat dan reviewer menyampaikan jawabannya sebagai teks kepada sesi utama; keduanya dicatat di notulen, dan laporan ronde 1 tidak diubah.
7. Kalau masih ada perbedaan pendapat setelah ronde 2, Delivery PM menyusun pilihan beserta untung dan ruginya untuk diputuskan Pemilik.
8. Mulai tugas pembuat `delivery-pm` atau `technical-writer` untuk menulis notulen kedua ronde di `docs/review/<tanggal>-<objek>-notulen.md`. Sertakan tanggapan dan penilaian ronde 2 di prompt-nya. Pastikan laporan setiap reviewer sudah tersimpan dengan nama yang benar dan memiliki SHA-256.
9. Mulai tugas pembuat `delivery-pm` untuk menyusun Ringkasan Gerbang satu halaman di `docs/review/G<n>-ringkasan.md` dan daftar periksa kriteria di `docs/review/G<n>-kriteria.md`. Bagian "Laporan review" di daftar periksa itu memuat setiap laporan baru di `docs/review/`: yang dipakai untuk gerbang ini, dan yang tidak dipakai beserta alasannya.
10. Jalankan `node ".claude/tools/periksa-gabung.mjs" --data "$HOME/.claude/hidup-data" --pending --gate <n>`. Kalau kode keluarnya bukan 0, gerbang tidak boleh diajukan atau ditutup.
   - Pelanggaran yang menunggu: laporkan kepada Pemilik proyek dan tunggu keputusannya.
   - Laporan tanpa catatan bukti skill yang cocok, atau dengan catatan berisi ketidakcocokan: lanjutkan reviewer yang sama dengan SendMessage dan minta laporan lengkapnya lagi, atau ulangi review (alur agent Bagian C). Keputusan Pemilik proyek atas catatan pelanggaran tidak menggantikan langkah ini.
   - Tampilkan kepada Pemilik proyek laporan yang disebut dipakai tanpa bukti skill, misalnya pendapat model AI lain.
11. Tampilkan Ringkasan Gerbang kepada Pemilik dan minta salah satu keputusan: **Disetujui**, **Disetujui dengan catatan**, atau **Ditolak** beserta alasan.
12. Sesi utama hanya mencatat keputusan Pemilik proyek di `docs/keputusan/log-keputusan.md`, termasuk kutipan kata-katanya. Setelah itu mulai tugas pembuat `delivery-pm` untuk menyalin keputusan itu ke Ringkasan Gerbang, dan gabungkan hasilnya sebelum langkah 13. Sesi utama tidak mengubah Ringkasan Gerbang, karena file itu milik peran dan pemeriksaan di GitHub menolak commit sesi utama. Setiap catatan "Disetujui dengan catatan" diberi penanggung jawab dan tenggat. Penolakan diteruskan kepada `process-improvement-lead` sebagai data evaluasi.
13. Kalau gerbang disetujui, ulangi pemeriksaan langkah 10, lalu tutup gerbang dengan pull request dari branch integrasi `kerja/<proyek>/integrasi` ke `main` (alur agent Bagian G3; untuk `hidup-sdlc`, Bagian D). Minta persetujuan sebelum push. Pull request dibuat sesi utama dengan akun agent lewat perintah `gh api` di Bagian G3, lalu disetujui `hidupgroup` dan di-merge oleh manusia dengan merge commit, tidak dengan squash, dan tidak pernah oleh agent atau sesi utama. Kalau gerbang ditolak, `main` tidak berubah dan perbaikan berlanjut di branch integrasi. Kalau bukti skill hilang karena VM sesi berganti, review yang buktinya hilang diulang sebelum gerbang ditutup.

## Aturan

- Gerbang tidak boleh diajukan apabila masih ada temuan Kritis atau Tinggi, cacat Sedang yang terbuka, veto aktif, penundaan aktif, penggabungan yang ditolak, catatan pelanggaran akses yang belum diputuskan Pemilik proyek, atau laporan review yang dipakai tanpa bukti skill yang cocok.
- **Dry run.** Veto risiko 23 dan 28 Desember 2026 tidak menahan pengajuan Gerbang 1 sampai 5 pada dry run yang berjalan di sesi cloud repositori `hidup-sdlc-uji` dengan data dan rahasia palsu serta tanpa deploy ke produksi; gerbang yang lulus di sana tidak membuktikan kontrol Piagam 1.10 aktif atau syarat siap bangun terpenuhi, dan veto atau penundaan lain tetap menahan gerbang.
- Gerbang 5 mengikuti Piagam Bagian 5.6 butir 2 dan kriteria menurut jenis rilis.
- Diam tidak dianggap persetujuan.
