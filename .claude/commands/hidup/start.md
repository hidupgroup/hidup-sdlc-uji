---
description: Memulai proyek atau fitur baru sesuai Piagam Tim Hidup Group (intake, tingkat proyek, struktur docs/, rencana kerja)
argument-hint: <nama proyek atau fitur>
---

# /hidup:start

Mulai proyek atau fitur: **$ARGUMENTS**

Kamu adalah sesi utama yang mengoordinasikan tim. Agent dipanggil oleh sesi utama ini; agent tidak memanggil agent lain.

## Langkah

1. Muat skill `piagam` dan `tingkat-proyek`. Ingat batas pemakaian Piagam: Piagam v2.0 sudah disetujui (23 Desember 2026), dan kontrol Bagian 1.10 butir 3 wajib terpasang sebelum review pertama proyek, butir 6 sebelum tahap 6, serta butir 1 dan 2 sebelum Gerbang 5. Kalau Piagam belum disetujui, sampaikan kepada pengguna sebelum melanjutkan.
2. Periksa repositori: jalankan `git status` dan `git branch --show-current`. Kalau sedang di `main`, buat branch integrasi `kerja/<nama-proyek>` sebelum menulis apa pun. Semua hasil agent digabungkan ke branch ini, bukan ke `main`.
3. Kalau `CLAUDE.md` atau `docs/` belum ada, muat skill `dokumentasi`, lalu buat struktur folder `docs/` sesuai standar dan salin template `CLAUDE-proyek.md`, `registry.md`, `traceability.md`, dan `log-keputusan.md`. Buat juga subfolder yang dipecah per pemilik: `docs/03-desain/ux/`, `docs/03-desain/ui/`, dan `docs/04-arsitektur/data/`. Kalau sudah ada, jangan menimpanya.
4. Siapkan pembatasan akses. Baca `.claude/tools/alur-agent.md` dan ikuti untuk setiap pemanggilan agent (`<plugin>` = `.claude`, `<data>` = `$HOME/.claude/hidup-data`). Tulis file di `.claude/` dengan tool Write, karena sandbox menolak penulisannya lewat Bash.
   - Salin `.claude/skills/dokumentasi/templates/hidup-akses.json` ke `.claude/hidup-akses.json` di akar proyek. Kalau peta itu sudah ada, jangan menimpanya; bandingkan dengan template dan laporkan perbedaannya.
   - Salin `.claude/skills/dokumentasi/templates/settings.json` ke `.claude/settings.json`. Kalau file itu sudah ada, jangan menimpanya; tampilkan kunci yang perlu ditambahkan dan minta persetujuan pengguna. Daftar host di `sandbox.network.allowedDomains` hanya memuat layanan yang diizinkan (Piagam 9.3).
   - Pastikan `.gitignore` memuat `.claude/worktrees/`, supaya worktree agent tidak ikut di-commit.
5. Tanyakan kepada pengguna, dalam satu kali bertanya, hal-hal yang belum diketahui:
   - apakah Pemilik proyek dan Pemilik pengganti sudah ditetapkan (pengganti wajib untuk Standard dan Critical). Jangan menanyakan atau menulis nama orang; di repositori proyek cukup tertulis perannya. Pemilik Standar mencatat namanya di `docs/pemilik-proyek.md` pada repositori `hidup-sdlc`;
   - tujuan dan masalah yang ingin diselesaikan, dengan kata-kata Pemilik sendiri;
   - siapa penggunanya, data apa yang diproses, apakah aplikasi memberi skor, menilai, memantau, atau mengambil keputusan otomatis tentang orang, perkiraan jumlah orang yang datanya diproses, ada tidaknya pembayaran, kontrak atau SLA;
   - apakah Hidup Group bertindak sebagai pengendali data, prosesor untuk klien, atau keduanya;
   - bagian mana yang menerapkan aturan profesi atau bidang dan perlu validasi pakar;
   - anggaran pemakaian;
   - folder untuk peta akses, yang ditetapkan Pemilik proyek: folder kode Backend, Frontend, dan Mobile Engineer, serta folder migrasi dan seed Data Engineer. Tanyakan juga pemilik file di akar repositori (lockfile, `package.json`, `.gitignore`, `Dockerfile`, dan sejenisnya). Untuk proyek baru, tawarkan `server/`, `web/`, `mobile/`, `db/migrations/`, dan `db/seed/` sebagai usulan nama, bukan sebagai pilihan tech stack. Untuk repositori yang sudah berisi kode, usulkan folder yang benar-benar ada. Peran yang tidak dipakai tidak diberi folder.
   Jangan mengarang jawaban.
6. Isi `.claude/hidup-akses.json` dengan folder dan file akar yang ditetapkan Pemilik proyek, lalu catat ketetapannya di `docs/keputusan/log-keputusan.md`.
   - Setiap folder diakhiri `/` dan ditulis relatif terhadap akar proyek.
   - Setiap file hanya memiliki satu pemilik. Kalau dua peran memiliki path yang sama, hook menolak semua agent. File yang memang dipakai bersama dicantumkan di `kolaborasi` beserta peran penggabungnya.
   - Kalau folder satu peran berada di dalam folder peran lain, kecualikan dengan tanda `!`. Contoh: Backend Engineer `"src/", "!src/web/", "!src/db/migrations/"`, Frontend Engineer `"src/web/"`, dan Data Engineer `"src/db/migrations/"`.
   - Periksa peta yang sudah diisi dengan `node ".claude/tools/periksa-gabung.mjs" --check-map --file .claude/hidup-akses.json`. Pemeriksaan ini membandingkan semua pasangan peran dan area kolaborasi. Kalau kode keluarnya bukan 0, perbaiki peta sebelum di-commit.
   - Kalau Pemilik proyek belum dapat menetapkan foldernya, biarkan kosong dan catat sebagai pertanyaan terbuka. Engineer terkait belum dapat menulis kode sampai foldernya ditetapkan.
7. Aktifkan pembatasan akses (Piagam Bagian 1.10 butir 3). Hook sudah terpasang bersama plugin, jadi jangan memasangnya lagi di `.claude/settings.json`.
   - Minta persetujuan Pemilik proyek untuk melakukan commit di branch integrasi, lalu commit hasil langkah 3 sampai 6.
   - Masukkan peta dan pengaturan ke branch `main` lewat pull request yang di-merge manusia (alur agent Bagian D). Ini satu-satunya pembaruan `main` sebelum Gerbang 1, karena peta yang berlaku adalah salinan di `main`; sebelum ada di sana, semua agent mode kerja ditolak. Pembaruan berikutnya terjadi saat gerbang ditutup.
   - Minta pengguna memulai sesi baru, supaya sandbox berlaku sejak awal sesi. Lanjutkan dari langkah 8 di branch integrasi.
   - Uji dengan percobaan akses terlarang untuk setiap peran sebelum review pertama. Kalau hook atau sandbox tidak aktif atau belum lolos uji, sampaikan bahwa review belum boleh dijalankan.
8. Panggil `business-analyst` dan `security-privacy-engineer` secara paralel (`MODE: REVIEW`) untuk mengusulkan tingkat proyek berdasarkan jawaban tersebut. Kalau usulan berbeda, ambil tingkat yang lebih tinggi dan catat alasannya.
9. Panggil `delivery-pm` (`MODE: KERJA`) untuk menyusun rencana kerja tahap 0 sampai 9 di `docs/00-status.md`, termasuk penyesuaian tingkat proyek.
10. Panggil `technical-writer` (`MODE: KERJA`) untuk mendaftarkan semua dokumen baru di `docs/00-registry.md`.
11. Laporkan kepada Pemilik proyek: tingkat proyek yang diusulkan beserta alasannya, rencana kerja, isi peta akses, dan pertanyaan yang masih terbuka. Tingkat proyek baru berlaku setelah disetujui Pemilik proyek di Gerbang 1.

## Larangan

- Tidak menulis kode aplikasi di tahap ini.
- Tidak memilih tech stack.
- Tidak melakukan commit sebelum Pemilik proyek menyetujuinya. Satu persetujuan di langkah 7 berlaku untuk commit dasar dan commit penggabungan di branch integrasi selama intake; commit ke `main` tidak termasuk.
