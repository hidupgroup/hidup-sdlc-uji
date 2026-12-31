---
description: Memulai proyek atau fitur baru sesuai Piagam Tim Hidup Group (intake, tingkat proyek, struktur docs/, rencana kerja)
argument-hint: <nama proyek atau fitur>
---

# /hidup:start

Mulai proyek atau fitur: **$ARGUMENTS**

Kamu adalah sesi utama yang mengoordinasikan tim. Agent dipanggil oleh sesi utama ini; agent tidak memanggil agent lain.

## Langkah

1. Muat skill `piagam` dan `tingkat-proyek`. Ingat batas pemakaian Piagam: baca versi dan status Piagam serta syarat siap bangun di skill `piagam`, dan ingat bahwa kontrol Bagian 1.10 butir 3 wajib terpasang sebelum review pertama proyek, butir 6 sebelum tahap 6, serta butir 1 dan 2 sebelum Gerbang 5. Kalau Piagam belum disetujui atau tingkat pertama syarat siap bangun belum dinyatakan terpenuhi Pemilik Standar, sampaikan sebelum melanjutkan; proyek hanya boleh dipakai sebagai uji dengan data palsu. Dry run di `hidup-sdlc-uji` boleh berjalan sampai Gerbang 5 menurut pengecualian di skill `gerbang`.
2. Periksa repositori: jalankan `git status` dan `git branch --show-current`. Command ini berjalan di sesi cloud repositori proyek, di branch integrasi `kerja/<proyek>/integrasi`. Kalau branch itu belum dibuka, siapkan sesi dengan `node ".claude/tools/siapkan-sesi.mjs" --proyek <proyek> --peran integrasi` menurut alur agent Bagian G2. Kalau skrip itu menolak karena branch bernama sama sudah ada, tanyakan kepada Pemilik proyek apakah pekerjaan itu dilanjutkan; jangan menambahkan `--lanjut` sendiri.
   - Pastikan `.claude/hidup-versi.json` ada di `main`. Kalau tidak ada, berhenti: plugin belum dipasang. Minta manusia menjalankan pemasangan pertama menurut alur agent Bagian G5.
   - Kalau command ini dijalankan di Mac atau di repositori `hidup-sdlc`, berhenti dan jelaskan hal yang sama.
3. Muat skill `dokumentasi` untuk struktur `docs/` dan template. **Jangan membuat file milik peran lain dari sesi ini**, karena pemeriksaan di GitHub menolaknya. Yang ditulis sesi ini hanya `docs/keputusan/log-keputusan.md` dari template, kalau belum ada. File lain dibuat sesi peran pemiliknya pada langkah 9 dan 10, dan folder terbentuk bersama file pertamanya.
4. Baca `.claude/tools/alur-agent.md` Bagian G dan ikuti untuk setiap tugas (`<plugin>` = `.claude`, `<data>` = `$HOME/.claude/hidup-data`). **Tugas pembuat** adalah satu sesi cloud tersendiri menurut Bagian G1, bukan agent yang dipanggil di dalam sesi ini. Siapkan prompt-nya sebagai satu blok siap tempel per sesi, minta Pemilik proyek memulai sesi itu, lalu berhenti sampai hasilnya ada.
   - Setiap prompt dan jawaban memakai nama sesi dari Bagian G, misalnya `[kasir] SESI UTAMA` dan `[kasir] SESI product-manager`, dan jawaban akhir ditutup dengan baris "Berikutnya: ...".
   - Kalau izin awal di Bagian G2 butir 1 belum ada di prompt, mintalah sekali di langkah 5, lalu catat kutipannya di `docs/keputusan/log-keputusan.md`.
   - `.claude/`, `.github/`, `CLAUDE.md`, dan peta akses tidak ditulis dari sesi ini. Siapkan isinya sebagai teks; manusia memasukkannya lewat branch `pemeliharaan/<nama>` (Bagian G5).
   - Dasar peta adalah `.claude/skills/dokumentasi/templates/hidup-akses.json`, yang menjadi `.claude/hidup-akses.json`. Kalau peta sudah ada di `main`, jangan menimpanya; bandingkan dengan template dan laporkan perbedaannya.
   - `.claude/settings.json` berasal dari skrip penyaluran, dengan dasar `.claude/skills/dokumentasi/templates/settings.json`. Jangan menimpa atau mengubahnya sendiri.
5. Tanyakan kepada pengguna, dalam satu kali bertanya, hal-hal yang belum diketahui:
   - apakah Pemilik proyek dan Pemilik pengganti sudah ditetapkan (pengganti wajib untuk Standard dan Critical). Jangan menanyakan atau menulis nama orang; di repositori proyek cukup tertulis perannya. Pemilik Standar mencatat namanya di `docs/pemilik-proyek.md` pada repositori `hidup-sdlc`;
   - tujuan dan masalah yang ingin diselesaikan, dengan kata-kata Pemilik sendiri;
   - siapa penggunanya, data apa yang diproses, apakah aplikasi memberi skor, menilai, memantau, atau mengambil keputusan otomatis tentang orang, perkiraan jumlah orang yang datanya diproses, ada tidaknya pembayaran, kontrak atau SLA;
   - apakah Hidup Group bertindak sebagai pengendali data, prosesor untuk klien, atau keduanya;
   - bagian mana yang menerapkan aturan profesi atau bidang dan perlu validasi pakar;
   - anggaran pemakaian;
   - folder untuk peta akses, yang ditetapkan Pemilik proyek: folder kode Backend, Frontend, dan Mobile Engineer, serta folder migrasi dan seed Data Engineer. Tanyakan juga pemilik file di akar repositori (lockfile, `package.json`, `.gitignore`, `Dockerfile`, dan sejenisnya). Untuk proyek baru, tawarkan `server/`, `web/`, `mobile/`, `db/migrations/`, dan `db/seed/` sebagai usulan nama, bukan sebagai pilihan tech stack. Untuk repositori yang sudah berisi kode, usulkan folder yang benar-benar ada. Peran yang tidak dipakai tidak diberi folder.
   Jangan mengarang jawaban.
6. Isi `.claude/hidup-akses.json` sebagai usulan di folder sementara di luar repositori, dengan folder dan file akar yang ditetapkan Pemilik proyek, lalu catat ketetapannya di `docs/keputusan/log-keputusan.md`. Isi `"pemilik"` dengan akun GitHub manusia pemilik repositori.
   - Setiap folder diakhiri `/` dan ditulis relatif terhadap akar proyek.
   - Setiap file hanya memiliki satu pemilik. Kalau dua peran memiliki path yang sama, hook menolak semua agent. File yang memang dipakai bersama dicantumkan di `kolaborasi` beserta peran penggabungnya.
   - Kalau folder satu peran berada di dalam folder peran lain, kecualikan dengan tanda `!`. Contoh: Backend Engineer `"src/", "!src/web/", "!src/db/migrations/"`, Frontend Engineer `"src/web/"`, dan Data Engineer `"src/db/migrations/"`.
   - Periksa peta yang sudah diisi dengan `node ".claude/tools/periksa-gabung.mjs" --check-map --file <file usulan>`. Pemeriksaan ini membandingkan semua pasangan peran dan area kolaborasi. Kalau kode keluarnya bukan 0, perbaiki usulan sebelum diserahkan.
   - Kalau Pemilik proyek belum dapat menetapkan foldernya, biarkan kosong dan catat sebagai pertanyaan terbuka. Engineer terkait belum dapat menulis kode sampai foldernya ditetapkan.
7. Aktifkan pembatasan akses (Piagam Bagian 1.10 butir 3).
   - Tampilkan usulan peta dan `CLAUDE.md` (dari template `CLAUDE-proyek.md`). Setelah Pemilik proyek menyetujuinya, manusia memasukkan keduanya ke branch `main` lewat jalur pemeliharaan dengan akun `hidupgroup` (alur agent Bagian G5). Peta yang berlaku adalah salinan di `main`; sebelum ada di sana, tidak ada tugas pembuat yang boleh dimulai.
   - Setelah masuk ke `main`, jalankan `git fetch origin main:main`, gabungkan `origin/main` ke branch integrasi dengan `git merge --no-ff`, lalu jalankan `/hidup:setup` untuk memeriksa pengaturan GitHub dan sisi Claude (Bagian G4).
   - Uji dengan percobaan akses terlarang untuk setiap peran sebelum review pertama. Kalau pemeriksaan di GitHub atau hook tidak aktif atau belum lolos uji, sampaikan bahwa review belum boleh dijalankan.
8. Panggil `business-analyst` dan `security-privacy-engineer` secara paralel (`MODE: REVIEW`) untuk mengusulkan tingkat proyek berdasarkan jawaban tersebut. Kalau usulan berbeda, ambil tingkat yang lebih tinggi dan catat alasannya.
9. Mulai tugas pembuat `delivery-pm` untuk menyusun rencana kerja tahap 0 sampai 9 di `docs/00-status.md`, termasuk penyesuaian tingkat proyek.
10. Mulai tugas pembuat `technical-writer` untuk membuat `docs/00-registry.md` dan `docs/traceability.md` dari template dan mendaftarkan semua dokumen baru. Gabungkan hasil langkah 9 dan 10 menurut Bagian G2.
11. Laporkan kepada Pemilik proyek: tingkat proyek yang diusulkan beserta alasannya, rencana kerja, isi peta akses, dan pertanyaan yang masih terbuka. Tingkat proyek baru berlaku setelah disetujui Pemilik proyek di Gerbang 1.

## Larangan

- Tidak menulis kode aplikasi di tahap ini.
- Tidak memilih tech stack.
- Tidak melakukan commit sebelum Pemilik proyek menyetujuinya. Satu persetujuan di awal berlaku untuk commit dan push di branch `kerja/<proyek>/`, dan untuk pembuatan pull request sesudah gerbangnya disetujui (alur agent Bagian G2). Merge dan persetujuan gerbang tidak pernah termasuk.
