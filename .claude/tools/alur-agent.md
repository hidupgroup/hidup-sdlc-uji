# Alur Memanggil Agent

Panduan untuk sesi utama (CR-002 Bagian 4.3). Command `hidup` merujuk ke file ini. `<plugin>` dan `<data>` adalah dua folder yang disebutkan command saat meminta panduan ini dibaca.

**Pilih alurnya lebih dahulu:**

- **Repositori proyek aplikasi, termasuk `hidup-sdlc-uji`:** ikuti Bagian G (sesi cloud). Dari bagian lain, hanya Bagian B dan C yang ikut dipakai. Bagian A, D, dan F tidak dipakai.
- **Repositori `hidup-sdlc` sendiri:** ikuti Bagian A sampai F di sesi lokal Mac.

Baris pertama prompt setiap agent `hidup:*` menentukan modenya. Hook mendaftarkan mode itu sebelum agent berjalan dan menolak pemanggilan tanpa baris tersebut.

| Mode | Baris pertama prompt | Dipakai untuk |
| --- | --- | --- |
| Kerja | `MODE: KERJA` | Membuat atau mengubah file, termasuk menjalankan test |
| Review | `MODE: REVIEW` | Menilai, menjawab, atau mengusulkan tanpa mengubah file |

## Branch

Bagian ini untuk `hidup-sdlc` di Mac. Repositori proyek memakai nama branch di Bagian G.

- **Branch integrasi**, yaitu `kerja/<nama-proyek>`, adalah tempat sesi utama bekerja dan menggabungkan hasil agent.
- **Branch agent** dibuat otomatis untuk setiap agent di worktree-nya, dari commit terakhir branch integrasi.
- **`main`** hanya diperbarui lewat pull request yang di-merge manusia saat gerbang ditutup (Bagian D). Sandbox menolak penulisan ke ref `main`, sedangkan branch lain tetap dapat ditulis.

## A. Mode kerja

1. Pastikan sesi utama berada di branch integrasi dan `.claude/hidup-akses.json` sudah ada di `main`.
2. Commit keadaan dasar. Semua file harus sudah di-commit, karena agent bekerja dari commit terakhir. Pemilik proyek cukup menyetujui commit di branch integrasi satu kali di awal pekerjaan.
3. Panggil agent dengan baris pertama `MODE: KERJA` dan parameter `isolation: "worktree"`. Hook mencatat branch integrasi, commit dasar, SHA `main`, git hook, konfigurasi git, dan pengaturan Claude Code. Sebutkan file yang harus dihasilkan. Isi untuk file milik peran lain dikembalikan sebagai teks.
4. Selama agent bekerja, jangan mengubah `main`, konfigurasi git, atau pengaturan Claude Code. Perubahan itu membuat penggabungan ditolak.
5. Setelah agent selesai, periksa dan gabungkan hasilnya ke branch integrasi yang sama dengan ID agent dari hasil tool Agent:

   ```bash
   node "<plugin>/tools/periksa-gabung.mjs" --data "<data>" --agent <id> --merge
   ```

   Tindak lanjut menurut kode keluar:

   | Kode | Arti | Tindakan |
   | --- | --- | --- |
   | 0 | Lolos dan digabungkan ke branch integrasi, atau tidak ada perubahan | Catat SHA commit penggabungan |
   | 1 | Ditolak | Jangan menggabungkan dengan cara lain. Commit catatan di `docs/review/proses/pelanggaran-akses.md`, laporkan kepada Pemilik proyek, dan tunggu keputusannya |
   | 2 | Pemeriksaan gagal berjalan | Perbaiki penyebabnya, lalu ulangi. Jangan menggabungkan tanpa pemeriksaan |
   | 3 | Belum siap | Selesaikan penyebab yang disebutkan, lalu ulangi |

6. Kalau `HEAD` sesi utama sudah maju, misalnya karena agent lain digabungkan lebih dahulu, tambahkan `--expect-head <sha>`. Isi dengan SHA yang kamu catat sendiri, bukan hasil `git rev-parse HEAD` saat itu, karena commit yang tidak kamu kenal bisa berasal dari agent.
7. Untuk area kolaborasi, minta peran penggabung memeriksa perubahannya dalam mode review, lalu tambahkan `--integrator hidup:<peran>`.
8. Catat keputusan Pemilik proyek pada baris "Keputusan Pemilik proyek" di catatan pelanggaran, lalu commit. Kalau Pemilik proyek menerima file di luar wewenang, sesi utama yang menerapkan perubahan file itu sebagai commit tersendiri dengan merujuk keputusannya.

9. Saat agent berhenti, hook mencocokkan pemanggilan tool `Skill` di transkripnya dengan baris pertama hasilnya, `Skill dimuat: <daftar>`, dan dengan daftar "Wajib" di bagian "Skill yang dimuat sebelum bekerja" pada file agent. Skill wajib yang tidak dimuat, skill yang ditulis tetapi tidak dimuat, skill yang dimuat tetapi tidak ditulis, dan baris yang tidak ada dicatat di catatan pelanggaran. Penggabungan hasil agent itu dan penutupan gerbang tertahan sampai Pemilik proyek memutuskan. Aturan ini juga berlaku di mode review.
10. `periksa-gabung.mjs` juga menahan penggabungan (kode 3) kalau agent tidak punya catatan bukti skill, misalnya karena hook gagal, melewati batas waktu, atau agent dilanjutkan dan belum selesai lagi, dan kalau ketidakcocokan yang pernah dicatat hilang dari catatan pelanggaran. Lanjutkan agent yang sama dengan SendMessage dan minta hasil akhirnya lagi supaya hook memeriksanya. Kalau agent tidak dapat dilanjutkan, kerjakan ulang tugasnya dengan agent baru.

## B. Mode review

1. Panggil reviewer dengan baris pertama `MODE: REVIEW`, tanpa `isolation`. Write, Edit, MultiEdit, NotebookEdit, dan Bash ditolak, termasuk untuk reviewer yang perannya sama dengan pembuat. Agent yang punya Bash tidak mendapat Grep dan Glob dari Claude Code, termasuk `Explore`. Kalau reviewer perlu mencari file, sesi utama yang mencarinya dan mengirim daftar path.
2. Pengujian yang membutuhkan Bash dijalankan lebih dahulu sebagai tugas mode kerja. Hasilnya menjadi bahan review.
3. Reviewer mengembalikan laporan sebagai teks. Sesi utama menyimpannya tanpa mengubah isi di `docs/review/<tanggal>-<objek>-<peran>.md`, misalnya `2026-12-23-prd-qa-engineer.md`, dan mengakhirinya dengan baris baru.
4. Catat SHA-256 isi laporan sebagai baris terakhir file yang sama:

   ```bash
   f="docs/review/<tanggal>-<objek>-<peran>.md"; printf 'SHA-256 isi di atas baris ini: %s\n' "$(shasum -a 256 < "$f" | cut -d' ' -f1)" >> "$f"
   ```

   Pemeriksaannya: `sed '$d' "$f" | shasum -a 256` harus menghasilkan nilai yang sama.
5. Laporan yang sudah tersimpan tidak diubah lagi. Tanggapan dan penilaian ronde 2 dicatat di notulen.

## C. Sebelum menutup gerbang atau review

Untuk review:

```bash
node "<plugin>/tools/periksa-gabung.mjs" --pending
```

Untuk gerbang:

```bash
node "<plugin>/tools/periksa-gabung.mjs" --data "<data>" --pending --gate <n>
```

Kode keluar selain 0 berarti gerbang atau review belum boleh ditutup. Kode 1 berarti masih ada penggabungan yang ditolak, pelanggaran yang belum diputuskan Pemilik proyek, atau catatan yang belum di-commit. Kode 3 berarti ada masalah pada laporan review gerbang.

Pemeriksaan laporan gerbang berjalan sebagai berikut:

1. Bagian "Laporan review" di `docs/review/G<n>-kriteria.md` memuat setiap laporan agent tim yang belum ada di `main`, dengan keterangan dipakai atau tidak dipakai beserta alasannya. Laporan baru yang tidak terdaftar menahan gerbang.
2. Setiap laporan yang dipakai harus cocok dengan SHA-256 di baris terakhirnya dan dengan catatan bukti skill yang dibuat hook saat reviewer selesai. Perbedaan spasi dan baris baru diabaikan; perbedaan lain berarti isi file bukan hasil yang dikembalikan reviewer.
3. Laporan tanpa catatan yang cocok, atau dengan catatan berisi ketidakcocokan, menahan gerbang, juga setelah Pemilik proyek memutuskan catatan pelanggarannya. Kalau isi berubah saat disimpan, simpan ulang hasil aslinya. Selain itu, lanjutkan reviewer yang sama dengan SendMessage dan minta laporan lengkapnya lagi, atau ulangi review dengan agent baru.
4. Laporan hasil ulangan disimpan sebagai file baru, `docs/review/<tanggal>-<objek>-ulang-<peran>.md`. Laporan lama tidak diubah dan didaftarkan sebagai tidak dipakai, dengan alasannya.
5. Laporan yang bukan dari agent tim, misalnya pendapat model AI lain, tidak punya catatan bukti skill. Pemeriksaan menyebutkannya supaya Pemilik proyek mengetahuinya.

## D. Dari branch integrasi ke `main`

1. Lakukan hanya setelah Pemilik proyek menyetujui gerbang dan pemeriksaan Bagian C lolos. Tunggu sampai tidak ada agent yang berjalan dan semua hasil agent sudah digabungkan, karena `main` yang berubah membuat penggabungan agent ditolak.
2. Buat pull request dari branch integrasi ke `main` setelah Pemilik proyek menyetujui push-nya. Kalau sandbox menghalangi `git push` atau `gh`, berikan perintahnya kepada pengguna untuk dijalankan sendiri.
3. Manusia yang me-merge pull request itu dengan merge commit. Jangan memakai squash atau rebase, karena hasil pemeriksaan kepemilikan tersimpan di pesan commit penggabungan.
4. Minta pengguna memperbarui `main` lokal sendiri dengan mengetik `! git fetch origin main:main`. Setelah itu sesi utama menjalankan `git merge --ff-only main` di branch integrasi dan melanjutkan pekerjaan.

Satu pengecualian: saat proyek dimulai, peta akses dan pengaturan proyek masuk ke `main` sebelum agent pertama bekerja, karena peta yang berlaku adalah salinan di `main`. Jalurnya tetap pull request yang di-merge manusia. Perubahan peta sesudahnya baru berlaku setelah gerbang berikutnya ditutup.

## E. Batas

Hook hanya memberi peringatan dini. Bukti bahwa file tidak berubah di luar wewenang adalah hasil `periksa-gabung.mjs` di pesan commit penggabungan. Sesi utama tidak dibatasi mekanisme ini, dan pembacaan file tidak dibatasi. Pencocokan skill membuktikan bahwa skill dipanggil dan berhasil dimuat, bukan bahwa isinya diikuti. Catatan bukti skill yang tidak ada menahan penggabungan hasil mode kerja dan penutupan gerbang yang memakai laporan reviewer itu. Penutupan `/hidup:review` di luar gerbang hanya tertahan oleh ketidakcocokan yang tercatat, bukan oleh catatan yang tidak ada. Catatan itu tersimpan di folder data plugin pada komputer tempat agent berjalan, sehingga gerbang ditutup dari komputer yang sama; di komputer lain, laporannya dianggap tidak punya bukti. Apakah semua reviewer wajib sudah memberi laporan, dan apakah alasan "tidak dipakai" layak, tetap diperiksa manusia.

## F. Pemulihan peta akses

Pakai bagian ini kalau peta di `main` hilang, rusak, atau memiliki kepemilikan yang tumpang tindih. Tandanya: hook menolak semua agent mode kerja, dan `node "<plugin>/tools/periksa-gabung.mjs" --check-map` keluar dengan kode selain 0.

1. Hentikan pemanggilan agent mode kerja dan jangan menggabungkan hasil agent yang sedang berjalan. Pemulihan mengubah `main`, sehingga hasil agent dari sebelum pemulihan ditolak.
2. Cari penyebabnya dengan `git log -p refs/heads/main -- .claude/hidup-akses.json`. Laporkan perubahan yang tidak dikenal kepada Pemilik proyek sebelum melanjutkan.
3. Commit pekerjaan di branch integrasi, lalu buat branch tersendiri dari `main`, misalnya `kerja/pemulihan-peta`. Jangan memakai branch integrasi, karena pekerjaan yang belum disetujui di gerbang akan ikut masuk ke `main`. Kalau sandbox menolak perpindahan branch, minta pengguna mengetik `! git switch -c kerja/pemulihan-peta main`.
4. Dengan tool Write, tulis ulang `.claude/hidup-akses.json` dari template plugin yang versinya terkunci, `<plugin>/skills/dokumentasi/templates/hidup-akses.json`. Jangan memperbaiki peta yang rusak dan jangan memakai salinan di folder kerja atau worktree agent. Isi folder proyek menurut ketetapan yang tercatat di `docs/keputusan/log-keputusan.md`; tanyakan yang tidak tercatat kepada Pemilik proyek.
5. Periksa hasilnya, dan perbaiki sampai kode keluarnya 0:

   ```bash
   node "<plugin>/tools/periksa-gabung.mjs" --check-map --file .claude/hidup-akses.json
   ```

6. Tunjukkan perbedaannya dengan template dan dengan peta sah terakhir di riwayat `main`, lalu minta persetujuan Pemilik proyek. Catat kutipan persetujuannya di `docs/keputusan/log-keputusan.md`.
7. Commit hanya peta dan log keputusan, lalu buat pull request ke `main` setelah Pemilik proyek menyetujui push-nya. Pull request itu di-merge manusia dengan merge commit.
8. Minta pengguna mengetik `! git fetch origin main:main`, lalu pastikan peta di `main` sah dengan `node "<plugin>/tools/periksa-gabung.mjs" --check-map`. Kembali ke branch integrasi dan gabungkan `main` ke sana. Kalau sandbox menolak karena peta ikut berubah, minta pengguna yang menjalankannya dengan awalan `!`.
9. Panggil ulang agent yang hasilnya belum digabungkan. Penggabungan dari sebelum pemulihan yang terlanjur dicoba tercatat sebagai penggabungan ditolak dan tetap menunggu keputusan Pemilik proyek.

## G. Alur sesi cloud untuk repositori proyek

Berlaku menurut CR-002 Bagian 4 (K6). Yang menentukan boleh tidaknya hasil masuk ke `main` adalah pemeriksaan di GitHub dan persetujuan manusia. Hook di dalam sesi hanya peringatan dini.

**Nama branch bukan bukti peran.** Peta kepemilikan mencegah salah kerja, bukan pagar terhadap agent yang dimanipulasi. Pagarnya adalah review dan persetujuan `hidupgroup`.

**Dilarang di semua sesi agent proyek:** tool `mcp__` apa pun termasuk konektor, plugin dari akun Claude, Projects, `/web-setup`, dan akses ke komputer lokal. Pengaturan dan pemeriksaannya ada di G4 butir 11.

**Review proyek tidak dijalankan di Mac dengan plugin `hidup` aktif.** Hook plugin dan hook salinan proyek lalu berjalan bersamaan dan saling menolak nama skill, sehingga reviewer tidak dapat memuat skill wajibnya. Jalankan review di sesi cloud (G2).

| Branch | Isi | Dikirim oleh |
| --- | --- | --- |
| `kerja/<proyek>/<peran>` | Hasil satu peran, misalnya `kerja/kasir/backend-engineer` | Sesi cloud peran itu |
| `kerja/<proyek>/integrasi` | Gabungan hasil semua peran, laporan review, dan log keputusan | Sesi utama |
| `main` | Hasil yang sudah disetujui | Manusia, lewat pull request |

Branch integrasi memakai akhiran `/integrasi`. Git tidak dapat menyimpan `kerja/<proyek>` dan `kerja/<proyek>/<peran>` bersamaan, sehingga GitHub menolak salah satunya.

### G1. Tugas pembuat

1. **Pemilik proyek atau orang yang ditunjuknya** memulai satu sesi cloud untuk setiap tugas pembuat. Sesi utama tidak dapat memulainya, karena semua tool `mcp__` ditolak; sesi utama hanya menyiapkan teks prompt-nya, lalu berhenti dan menunggu. Setiap sesi:
   - memakai **satu repositori saja**. Pada sesi dengan beberapa repositori, Claude Code tidak membaca hook dan aturan izin di `.claude/settings.json`;
   - dimulai dari **`main`**, bukan dari branch kerja, karena pengaturan dibaca dari branch tempat sesi dimulai.
2. Sesi itu sendiri yang bekerja sebagai peran tersebut. Jangan memanggil agent `MODE: KERJA` di dalamnya. Pakai prompt awal seperti ini:

   ```text
   Kamu bekerja sebagai <peran> untuk proyek <proyek>. Baca .claude/agents/<peran>.md dan muat semua skill wajibnya sebelum bekerja.
   Tugas: <tugas dan file yang harus dihasilkan>.
   Kerjakan di branch kerja/<proyek>/<peran> dan ubah hanya file milik peranmu.
   Ikuti Bagian G1 di .claude/tools/alur-agent.md, mulai dari pemeriksaan pengaturan di butir 3.
   ```

3. Siapkan pengaturan dan branch dalam tiga langkah: periksa pengaturan, pindah branch, lalu periksa pengaturan **sekali lagi**. Hook dibaca dari branch yang sedang dibuka, sehingga branch lama membawa hook lama.

   **Pemeriksaan pengaturan:**

   ```bash
   git fetch origin && git diff --quiet origin/main -- ':(top).claude' ':(top).mcp.json' ':(top)CLAUDE.md' ':(top)CLAUDE.local.md' ':(top)AGENTS.md' && titipan=$(git ls-files --others -- ':(top).claude' ':(top).mcp.json' ':(top)CLAUDE.md' ':(top)CLAUDE.local.md' ':(top)AGENTS.md' ':(top,exclude).claude/worktrees/') && [ -z "$titipan" ] && echo "pengaturan sama dengan main"
   ```

   Perintah ini juga melihat file yang tidak dilacak git, kecuali worktree agent di `.claude/worktrees/`. Tanda `:(top)` membuatnya memeriksa seluruh proyek, juga kalau dijalankan dari subfolder. Kalau kalimat "pengaturan sama dengan main" tidak muncul, tampilkan penyebabnya dengan perintah di bawah, lalu berhenti dan laporkan kepada Pemilik proyek. Kegagalan jaringan juga membuat kalimat itu tidak muncul.

   ```bash
   git diff --stat origin/main -- ':(top).claude' ':(top).mcp.json' ':(top)CLAUDE.md' ':(top)CLAUDE.local.md' ':(top)AGENTS.md'; git ls-files --others -- ':(top).claude' ':(top).mcp.json' ':(top)CLAUDE.md' ':(top)CLAUDE.local.md' ':(top)AGENTS.md' ':(top,exclude).claude/worktrees/'
   ```

   **Pindah branch,** dengan satu perintah yang sesuai keadaannya. `git fetch origin` di depan wajib, karena `origin/main` di sesi cloud dapat tertinggal dari GitHub.
   - Branch peran belum ada, branch integrasi sudah ada:

     ```bash
     git fetch origin && git switch --no-track -c kerja/<proyek>/<peran> origin/kerja/<proyek>/integrasi && git merge --no-ff origin/main && git fetch origin main:main
     ```

   - Branch peran dan branch integrasi belum ada:

     ```bash
     git fetch origin && git switch --no-track -c kerja/<proyek>/<peran> origin/main && git fetch origin main:main
     ```

   - Branch peran dan branch integrasi sudah ada:

     ```bash
     git fetch origin && git switch kerja/<proyek>/<peran> && git merge --no-ff origin/main && git merge --no-ff origin/kerja/<proyek>/integrasi && git fetch origin main:main
     ```

   - Branch peran sudah ada, branch integrasi belum ada:

     ```bash
     git fetch origin && git switch kerja/<proyek>/<peran> && git merge --no-ff origin/main && git fetch origin main:main
     ```

   Kalau perintah itu berhenti di tengah, misalnya karena konflik, hook yang aktif mungkin masih versi lama. Jangan melanjutkan pekerjaan dan jangan push. Lihat keadaannya dengan `git status`: kalau ada penggabungan yang belum selesai, jalankan `git merge --abort`; kalau branch sudah berpindah, kembali dengan `git switch -`. Lalu laporkan. Konflik dengan branch integrasi di file milik peran sendiri boleh diselesaikan di sini; sesudahnya jalankan `git fetch origin main:main`.

   Pindah branch saat rilis plugin berganti dapat menulis satu entri "Perlu diperiksa" untuk file pengaturan di `docs/review/proses/pelanggaran-akses.md`. Jangan menghapusnya; laporkan, dan Pemilik proyek yang memutuskan.
4. Commit hanya file milik peran, bukan dengan `git add --all`. Kalau hook menulis `docs/review/proses/pelanggaran-akses.md` di sesi ini, jangan meng-commit file itu di branch peran; laporkan isinya kepada sesi utama. Jangan menulis baris `Hidup-*` di pesan commit. File milik peran lain dikembalikan sebagai usulan teks.
5. Periksa sebelum push ke `kerja/<proyek>/<peran>`:

   ```bash
   git fetch origin main:main && node ".claude/tools/periksa-pr.mjs" --branch kerja/<proyek>/<peran>
   ```

   Pengambilan `main` di depan wajib, karena pemeriksaan ini memakai peta dan riwayat `main` di sesi itu.

   Tautan simbolik, submodule, Git LFS, dan pull request yang terlalu besar ditolak; pesannya menyebut batasnya. Yang diperiksa adalah commit yang belum ada di `main` dan belum ada di branch integrasi. Push hanya kalau kode keluarnya 0.

   Kalau keluarannya menyebut "Ada alamat email yang mungkin milik orang", **berhenti sebelum push** walaupun kode keluarnya 0. Laporkan nama file dan SHA commit persis seperti di keluaran itu, tanpa menulis alamatnya, lalu tunggu keputusan Pemilik proyek. Alamat yang sudah masuk ke repositori publik tidak dapat ditarik kembali.

   Izin Pemilik proyek berlaku untuk file dan SHA commit yang disebut, dan dicatat **sesi utama** di `docs/keputusan/log-keputusan.md` (G2 butir 2). Cari setiap SHA commit di sana:

   ```bash
   git fetch origin && git show origin/kerja/<proyek>/integrasi:docs/keputusan/log-keputusan.md | grep -F '<SHA commit>'
   ```

   Push hanya kalau **semua** file dan commit yang disebut peringatan ada di baris izin. Kalau salah satunya tidak ada, atau catatannya belum ada, tetap berhenti. Sesi pembuat tidak menulis izin.
6. Kalau ada commit yang ditolak, perbaiki commit itu sendiri sebelum push. Commit perbaikan di atasnya tidak cukup, karena setiap commit diperiksa. Rahasia yang sudah terkirim dianggap bocor dan harus diganti.

### G2. Sesi utama

1. Sesi utama juga berjalan di cloud dan dimulai dari `main`. Seperti di G1 butir 3, sesi itu menjalankan pemeriksaan pengaturan, pindah branch dengan satu perintah, lalu memeriksa pengaturan sekali lagi.
   - Branch integrasi sudah ada:

     ```bash
     git fetch origin && git switch kerja/<proyek>/integrasi && git merge --no-ff origin/main && git fetch origin main:main
     ```

   - Branch integrasi belum ada. Push branch ini sebelum sesi pembuat dimulai:

     ```bash
     git fetch origin && git switch --no-track -c kerja/<proyek>/integrasi origin/main && git fetch origin main:main
     ```

   Jangan menjalankan `git fetch origin main:main` selama `main` masih dibuka: git menolaknya. Di branch kerja perintah itu selalu dapat dijalankan.
2. Gabungkan setiap branch peran secara terpisah, tanpa mengubah pesan bawaannya:

   ```bash
   git fetch origin
   ```

   ```bash
   git merge --no-ff origin/kerja/<proyek>/<peran>
   ```

   Setelah setiap penggabungan, periksa sebelum push:

   ```bash
   git fetch origin main:main && node ".claude/tools/periksa-pr.mjs" --branch kerja/<proyek>/integrasi
   ```

   Push hanya kalau kode keluarnya 0. Kalau keluarannya menyebut "Ada alamat email yang mungkin milik orang", **berhenti sebelum push** walaupun kode keluarnya 0. Laporkan nama file dan SHA commit persis seperti di keluaran itu, tanpa menulis alamatnya, lalu tunggu keputusan Pemilik proyek. Alamat yang sudah masuk ke repositori publik tidak dapat ditarik kembali.

   **Izin untuk alamat email:**
   - Izin berlaku terus, tetapi hanya untuk file dan SHA commit yang disebut. Commit baru yang memuat alamat diputuskan lagi, juga di file yang sama. `git commit --amend` dan `git rebase` mengubah SHA, sehingga izin lamanya tidak berlaku. Penggabungan dengan `git merge --no-ff` tidak mengubah SHA commit yang digabungkan.
   - Sesi utama mencatatnya di `docs/keputusan/log-keputusan.md`, sesudah Pemilik proyek memutuskan. Kolom "Lingkup" berisi nama file dan commit persis seperti di keluaran pemeriksa, misalnya `server/kontak.ts (commit 1a2b3c4d5e)`, tanpa alamatnya. Kalau kutipannya memuat alamat, ganti dengan `<alamat email>`. **Jangan menulis izin tanpa keputusan Pemilik proyek.**
   - Cari setiap SHA commit yang disebut peringatan, lalu cocokkan nama filenya:

     ```bash
     grep -F '<SHA commit>' docs/keputusan/log-keputusan.md
     ```

   - Push hanya kalau **semua** file dan commit yang disebut peringatan ada di baris izin. Kalau daftarnya terpotong dengan "dan … lainnya", tidak semuanya dapat dicocokkan, jadi tetap berhenti.

   Dengan begitu masalah dan batas ukuran diketahui sebelum gerbang, bukan saat pull request dibuat.

   Pemeriksaan di GitHub membaca peran dari pesan itu dan mencocokkannya dengan branch peran di GitHub. Karena itu fast-forward, squash, dan rebase ditolak, dan branch peran tidak dihapus sebelum pull request selesai.
   Kalau pemeriksaan menolak karena pull request terlalu besar, kirim hasilnya bertahap: batalkan penggabungan terakhir yang belum di-push, ajukan pull request untuk hasil yang sudah boleh masuk menurut G3 butir 1, lalu gabungkan sisanya setelah pull request itu masuk ke `main`. Kalau hasil satu peran saja sudah melewati batas, sesi peran itu membuat ulang branch-nya dalam bagian yang lebih kecil. File di atas batas per file tidak dapat dikirim bertahap dan harus diletakkan di luar repositori.
3. Kalau ada konflik, batalkan dengan `git merge --abort`. Minta sesi peran pemilik file menggabungkan branch integrasi ke branch-nya dan menyelesaikan konfliknya di sana.
4. Jangan memakai `periksa-gabung.mjs --merge`. Perintah itu untuk alur Mac dan menulis baris `Hidup-*`, yang ditolak pemeriksaan di GitHub.
5. Sesi utama hanya meng-commit laporan review di `docs/review/`, `docs/keputusan/log-keputusan.md`, dan catatan pelanggaran. File lain dikerjakan sesi peran pemiliknya.
6. Reviewer dipanggil di sesi utama menurut Bagian B. Untuk area kolaborasi, minta peran penggabung memeriksanya dalam mode review.
7. Sebelum gerbang, jalankan pemeriksaan Bagian C dengan `<data>` = `$HOME/.claude/hidup-data`. Catatan bukti skill hanya ada di VM sesi itu, sehingga review dan pemeriksaan gerbang dijalankan di sesi utama yang sama. VM yang lama dijeda dapat diganti, dan buktinya ikut hilang; review yang buktinya hilang diulang.

### G3. Pull request dan merge

1. Hasil kerja masuk ke `main` pada dua waktu, dan keduanya dengan persetujuan Pemilik proyek (Piagam 6.4 butir 4):
   - **saat gerbang ditutup**, untuk dokumen dan hasil yang disetujui di gerbang itu;
   - **setelah gerbang internal sebuah user story ditutup** Delivery PM (Piagam 5.7), untuk kode dan dokumen user story itu. Masuk ke `main` berarti siap di-deploy ke staging, bukan ke produksi.

   Setelah Pemilik proyek menyetujui push-nya, **sesi utama** membuat pull request dari `kerja/<proyek>/integrasi` ke `main`, sehingga pembuatnya akun agent (`denyartech`). Jangan meminta `hidupgroup` membuatnya: GitHub tidak menerima persetujuan dari pembuat pull request, dan persetujuan `denyartech` tidak dihitung.

   Di sesi cloud, `gh api` adalah satu-satunya caranya. `gh pr` dan `gh issue` ditolak proxy GitHub sesi itu. Tulis isi pull request ke file di luar repositori, supaya tanda kutip di teksnya tidak merusak perintah:

   ```bash
   gh api --method POST repos/<owner>/<repo>/pulls -f title='<judul>' -f head='kerja/<proyek>/integrasi' -f base=main -F body=@<file> --jq '.number, .user.login'
   ```

   Pull request yang sudah terbuka dicari dengan `gh api --paginate 'repos/<owner>/<repo>/pulls?state=open' --jq '.[] | [.number, .head.ref] | @tsv'`.
2. Workflow `pemeriksaan-hidup` memeriksa setiap commit memakai skrip dan peta di `main`. Pesan lolos menyebut SHA `main` yang dipakai. Sesi utama membaca hasilnya dengan `gh api --paginate repos/<owner>/<repo>/commits/<SHA>/check-runs --jq '.check_runs[] | [.name, .status, .conclusion, .app.slug, .app.id] | @tsv'`. Yang sah hanya baris `pemeriksaan-hidup` dengan `completed`, `success`, `github-actions`, dan `15368`; status bernama sama dari aplikasi lain tidak dihitung. Review dibaca dengan `gh api --paginate repos/<owner>/<repo>/pulls/<nomor>/reviews --jq '.[] | [.user.login, .state, .commit_id] | @tsv'`.
3. Kalau `main` berubah, GitHub menahan merge sampai branch diperbarui. **Sesi utama** yang memperbaruinya: `git fetch origin main:main`, lalu `git merge --no-ff origin/main`, periksa, dan push. Pemeriksaan berjalan lagi dan persetujuan lama batal.

   `hidupgroup` tidak menekan "Update branch" pada pull request `kerja/`. GitHub mewajibkan push terakhir disetujui orang selain pengirimnya. Kalau tombol itu dihitung sebagai push, `hidupgroup` tidak lagi dapat menyetujui, dan persetujuan `denyartech` tidak dihitung. Kalau tombol terlanjur ditekan, minta sesi utama mengirim satu commit yang sah, misalnya catatan di `log-keputusan.md`, lalu `hidupgroup` menyetujui commit itu. Jangan memakai pengecualian admin untuk mengatasinya. Perilaku ini diuji pada uji 16.
4. Manusia memeriksa pull request, menyetujuinya dengan akun `hidupgroup`, lalu me-merge dengan merge commit. Sebelum menyetujui:
   - baca perubahan file, bukan hanya hasil pemeriksaan;
   - cocokkan setiap kutipan persetujuan baru di `log-keputusan.md` dan catatan pelanggaran dengan yang benar-benar pernah ditulis Pemilik proyek, karena sesi agent dapat menulis file itu. Kalau pemegang `hidupgroup` bukan Pemilik proyek, tanyakan langsung kepadanya di luar sesi Claude;
   - cari nama orang, karena pemeriksaan tidak mengenalinya di file proyek;
   - cari alamat email orang di perubahan file, pesan commit, serta judul dan uraian pull request. Log pemeriksaan menyebut file dan commit yang memuatnya, tetapi tetap hijau, dan judul serta uraian tidak diperiksanya. Setiap file dan SHA commit yang disebut harus ada di baris izin di `docs/keputusan/log-keputusan.md`. Kalau ada yang tidak tercatat, atau izinnya tidak pernah diberikan Pemilik proyek, jangan menyetujui.
5. Sesi Claude tidak menyetujui dan tidak me-merge. Ini aturan kerja: GitHub tidak menolak merge oleh akun agent setelah `hidupgroup` menyetujui. Karena itu merge tidak boleh memicu deploy.
6. **Merilis dan men-deploy** hanya dilakukan `hidupgroup`, dari akunnya sendiri dan setelah Gerbang 5 disetujui. Di halaman Releases, buat rilis baru dengan tag baru `v<angka>.<angka>.<angka>` dan target `main`. Tag dengan akhiran, misalnya `v1.2.0-rc.1`, tidak masuk ke produksi. Sebelum menerbitkan, pastikan commit terakhir `main` adalah merge yang sudah diperiksa. Jangan menerbitkan draf buatan akun lain dan jangan memberi tag pada commit di branch kerja: workflow deploy dibaca dari commit yang diberi tag. Sesi Claude tidak membuat tag, rilis, atau re-run.

### G4. Pengaturan GitHub yang dibutuhkan

Diatur manusia dengan akun `hidupgroup`. Tanpa pengaturan ini, hasil pemeriksaan dapat dilewati atau dipalsukan. Isi lengkap setiap pengaturan ada di `tools/pengaturan-github/` pada repositori `hidup-sdlc`, beserta urutan penerapannya. File itu acuan: ekspor pengaturan repositori dibandingkan dengannya setelah diterapkan, lalu pada setiap tinjauan hak akses triwulanan (Piagam 6.10). Pemegang `hidupgroup` yang membandingkannya dan mencatat hasilnya di log keputusan.

1. **Actions → Policies:** izinkan event `pull_request_target` hanya untuk `.github/workflows/pemeriksaan-hidup.yml`, dan jangan mengizinkan event lain. Repositori publik memblokir event ini secara bawaan. Membatasi event juga mencegah agent menjalankan workflow buatannya sendiri dari branch kerja.
2. **Actions → General:** izinkan hanya action milik GitHub, wajibkan kunci ke SHA commit lengkap, token workflow hanya baca, dan Actions tidak boleh menyetujui pull request.
3. **Ruleset `main` pertama, `kunci-main-pemeriksaan`, tanpa bypass:** wajibkan `pemeriksaan-hidup` dengan sumber **GitHub Actions**, wajibkan branch memuat `main` terbaru (Require branches to be up to date), dan tolak force push serta penghapusan. Tanpa sumber, akun mana pun yang punya hak tulis dapat membuat status dengan nama yang sama. Daftar bypass dibiarkan **kosong**, sehingga admin pun tidak dapat me-merge saat pemeriksaan merah. Ruleset kecil `kunci-main-riwayat`, juga tanpa bypass, mengulang penolakan force push dan penghapusan, supaya keduanya tetap berlaku kalau `kunci-main-pemeriksaan` dimatikan sementara (G5 butir 7).
4. **Ruleset `main` kedua, `kunci-main-persetujuan`:** wajibkan pull request dengan satu persetujuan, review dari code owner, persetujuan atas push terakhir (Require approval of the most recent reviewable push), pembatalan persetujuan lama saat ada commit baru, dan merge commit sebagai satu-satunya cara merge. Biarkan persetujuan tambahan untuk pull request Copilot tanpa pemilik (`require_extra_approval_for_unattributed_changes`) tetap aktif. Isi bypass hanya dengan peran **Repository admin**, lalu ubah "Always allow" menjadi **For pull requests only**. Jangan menambahkan peran, tim, atau aplikasi lain.
5. **Ruleset ketiga, `kunci-pemeliharaan` (K8):** hanya admin repositori yang boleh membuat, mengubah, dan menghapus branch pemeliharaan, sehingga akun agent tidak dapat menaruh commit di sana.

   | Bagian | Isi |
   | --- | --- |
   | Status | Active |
   | Target | `refs/heads/pemeliharaan/**` (di halaman GitHub: `pemeliharaan/**`) |
   | Aturan | `creation` (Restrict creations), `update` (Restrict updates), `deletion` (Restrict deletions), `non_fast_forward` (Block force pushes) |
   | Bypass | hanya `RepositoryRole` admin (Repository admin), `bypass_mode` `always` (Always allow) |

   Bypass di sini harus `always`, bukan mode khusus pull request seperti pada `main`, karena `hidupgroup` perlu push langsung ke branch pemeliharaan. Aktifkan sebelum branch `pemeliharaan/` pertama dibuat. Kalau branch seperti itu sudah ada sebelum ruleset aktif, hapus dan buat ulang dari `main`.
6. **Ruleset tag, `kunci-tag-rilis`:** hanya admin repositori yang boleh membuat, memindahkan, dan menghapus tag `v*`.
7. **CODEOWNERS** dari template memuat `* @hidupgroup`, sehingga hanya persetujuan `hidupgroup` yang memenuhi syarat, untuk semua file. File ini hanya berlaku kalau review code owner diwajibkan (butir 4).
8. Status check baru diwajibkan setelah workflow-nya ada di `main`.
9. **Workflow deploy** hanya berjalan dari rilis yang diterbitkan `hidupgroup` pada tag `v*` (G3 butir 6), dengan environment yang hanya menerima tag `v*`. Rahasianya hanya ada di environment itu; rahasia dan variabel di tingkat repositori harus kosong, karena akun agent mungkin dapat membuatnya. Rancangan dan urutan pemasangannya ada di `tools/pengaturan-github/`. Jangan memasangnya di repositori aplikasi sebelum uji 24 lulus. Untuk uji itu, pemasangan di `hidup-sdlc-uji` dengan rahasia palsu dibolehkan.
10. **Jangan membuka workflow test** atau event lain pada butir 1 di repositori aplikasi sebelum uji 25 lulus (CR-002 Bagian 4.9). Workflow yang menjalankan kode pull request dapat mengirim status lulus dengan nama yang sama. Untuk uji itu, pemasangan di `hidup-sdlc-uji` dibolehkan. Setelah dipasang:
    - test berjalan **setelah** `hidupgroup` membaca dan menyetujui commit terakhir, lalu menekan "Re-run jobs" pada `test-proyek`. Sebelum itu job-nya merah, dan itu wajar;
    - hanya repositori **tanpa dokumen rahasia klien** yang boleh memakai `tunggu_persetujuan=tidak`, atas keputusan Pemilik proyek yang dicatat di log keputusan;
    - kerentanan npm tingkat high dan critical menahan pull request. Perbaiki dengan memperbarui dependensinya;
    - `test-proyek` diwajibkan lewat ruleset tersendiri, `kunci-main-test`, bersama pull request kode yang pertama.
11. **Pengaturan di sisi Claude,** diperiksa sebelum setiap proyek dan setiap kali lingkungan cloud berubah:
    - akun GitHub yang terhubung ke Claude adalah `denyartech`. Jangan menjalankan `/web-setup`: perintah itu mengirim token `gh` komputer lokal ke akun Claude dan menggantikan koneksi tersebut;
    - semua konektor mati di **+** lalu **Plugins** pada kotak pesan sesi. Konektor tanpa tombol di sana, misalnya Claude Docs, dinilai dari laporan sesi;
    - pengaturan proyek menolak semua tool `mcp__` dan server MCP (`permissions.deny` dan `allowedMcpServers`), tool yang menambah skill atau plugin ke akun, `Workflow`, dan tool yang menjadwalkan pekerjaan;
    - plugin akun Claude dimatikan per nama lewat `enabledPlugins` di pengaturan proyek. **Plugin yang baru ditambahkan ke akun tidak tertutup otomatis.** Sebelum sesi dimulai, cocokkan daftar di claude.ai/customize/plugins dengan `enabledPlugins`, dan matikan skill akun di claude.ai/customize/skills;
    - **di awal sesi,** minta sesi menyebut semua tool (termasuk yang hanya dapat ditemukan lewat pencarian tool), server MCP, petunjuk dari server MCP, serta skill, agent, dan command dari luar `.claude/`. Nilai jawabannya dengan tabel ini:

      | Yang disebut sesi | Tindakan |
      | --- | --- |
      | Skill bawaan Claude Code, dan skill akun buatan Anthropic: `pdf`, `docx`, `pptx`, dan `xlsx` | Dibolehkan |
      | Nama lain berawalan `anthropic-skills:`. Awalan itu dipakai untuk semua skill yang disinkronkan dari akun, juga buatan sendiri | Cocokkan dengan claude.ai/customize/skills. Kalau bukan buatan Anthropic, hentikan sesi. Kalau tidak dapat dipastikan, ikuti baris terakhir |
      | Agent bawaan Claude Code, misalnya `Explore`, `Plan`, dan `general-purpose` | Dibolehkan |
      | Skill, agent, atau command dari plugin akun, dan skill akun lain | Hentikan sesi. Matikan di akun, dan tambahkan nama plugin-nya ke template |
      | Tool `mcp__`, server MCP, atau petunjuk dari server MCP | Hentikan sesi. Tidak boleh ada tool `mcp__` satu pun, dan tidak adanya tool belum membuktikan server-nya mati |
      | Nama yang asalnya tidak dapat dipastikan | Catat dan tanyakan kepada Pemilik Standar. Jangan dianggap lulus |
    - memory dimatikan khusus untuk Claude Code di **Settings > Your Claude > Apps with memory > Manage > Claude Code = Off**. Chat biasa tidak terdampak, dan memory Claude Code tidak wajib dinyalakan lagi. Memory seluruh akun tidak perlu dijeda; kalau tetap dilakukan, pilih **Pause memory, bukan Reset memory**, karena Reset menghapus semuanya secara permanen. Konektor dinyalakan lagi hanya setelah semua sesi agent selesai;
    - "Let cloud sessions use this computer" **selalu mati** di aplikasi Claude Desktop;
    - Claude Approvals tidak dipakai, sehingga tidak ada `.claude/approvals.yml`;
    - sesi dimulai sebagai sesi cloud biasa dengan satu repositori, bukan dari Projects. Projects tidak memuat hook dan aturan izin repositori.

### G5. Memasang dan memperbarui salinan plugin

1. Dari checkout `hidup-sdlc` di Mac, salin rilis yang disebut ke checkout repositori proyek:

   ```bash
   node tools/salurkan-ke-proyek.mjs --proyek <folder proyek> --versi <x.y.z> --sha-rilis <SHA commit rilis>
   ```

   SHA diambil dari catatan persetujuan rilis di `hidup-sdlc`, bukan dari tag, karena tag di komputer lokal dapat dipindahkan. Skrip menolak menulis tanpa SHA itu dan berhenti kalau tag menunjuk commit lain. Rilis uji tanpa tag hanya untuk `hidup-sdlc-uji`, dengan `--ref <SHA> --sha-rilis <SHA>`.

   Skrip ini membaca tag `v<x.y.z>`, hanya menulis file, dan tidak meng-commit. File proyek yang bukan salinan plugin tidak ditimpa tanpa `--timpa`.

   Nama orang tidak boleh ada di repositori proyek. Skrip mengganti nama di `tools/nama-orang.json` milik `hidup-sdlc` dengan perannya, dan berhenti tanpa menulis apa pun kalau masih ada bagian nama yang tersisa, misalnya nama depan saja. `--periksa` memakai penggantian yang sama. Nama orang di file proyek yang bukan salinan plugin tidak diperiksa.
2. Pastikan `.claude/hidup-akses.json` sudah terisi, termasuk `"pemilik"`: akun GitHub manusia pemilik repositori, yaitu `hidupgroup`. Pemeriksaan membaca nama ini dari `main`, bukan dari isi pull request.
3. **Pemasangan pertama** masuk ke `main` lewat pull request yang dibuat dan di-merge `hidupgroup`, sebelum status check diwajibkan (G4 butir 8). Isinya termasuk peta akses dari template dengan `"pemilik"` terisi. Folder kode di peta dan `CLAUDE.md` disusun saat `/hidup:start`, lalu masuk lewat jalur pemeliharaan; sebelum itu tidak ada tugas pembuat. Undang akun agent setelah semua pengaturan G4 aktif.
4. **Setiap perubahan sesudahnya** memakai jalur pemeliharaan. Ini berlaku untuk `.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, dan peta akses:
   1. Pastikan ruleset `kunci-pemeliharaan` aktif (G4 butir 5). Buat branch `pemeliharaan/<nama>` dari `main` terbaru, misalnya `pemeliharaan/plugin-0.3.0`. Branch ini hanya boleh berisi file tersebut; perubahan lain lewat branch kerja biasa.
   2. Commit, lalu periksa sebelum push:

      ```bash
      git fetch origin main:main && node ".claude/tools/periksa-pr.mjs" --branch pemeliharaan/<nama>
      ```

      Push hanya kalau kode keluarnya 0. Kalau keluarannya menyebut "Ada alamat email yang mungkin milik orang", **berhenti sebelum push** walaupun kode keluarnya 0. Laporkan nama file dan SHA commit persis seperti di keluaran itu, tanpa menulis alamatnya, lalu tunggu keputusan Pemilik proyek. Alamat yang sudah masuk ke repositori publik tidak dapat ditarik kembali. Aturan izinnya sama dengan G2 butir 2. Log keputusan tidak boleh ada di branch ini, jadi sesi utama mencatatnya di branch integrasi.

   3. Manusia push dan membuat pull request dengan akun `hidupgroup`. GitHub menolak push akun lain ke branch ini, dan pemeriksaan menolak pull request dari akun lain, apa pun nama branch-nya.
   4. Cocokkan commit terakhir branch dengan rilisnya: `git fetch` di checkout proyek, lalu perintah butir 1 ditambah `--periksa --commit origin/pemeliharaan/<nama>`. Kode keluar 0 berarti semua file salinan sama dan tidak ada file lain di `.claude/` dan `.github/`. `test-proyek.yml` dan `deploy.yml`, kalau dipasang, dibandingkan dengan rancangannya; perintah milik proyek di antara penanda `# proyek:` ditampilkan, jadi baca sendiri. File tambahan disebut satu per satu; hapus, atau pastikan memang diminta. Peta akses, `CLAUDE.md`, dan `AGENTS.md` tidak termasuk perbandingan ini, jadi baca perubahannya sendiri.
   5. Pastikan `pemeriksaan-hidup` lulus pada commit terakhir, lalu merge dengan merge commit memakai pengecualian admin (G4 butir 4). Pengecualian dibutuhkan karena GitHub tidak menerima persetujuan dari pembuat pull request itu sendiri.
5. **Pengecualian admin hanya menggantikan persetujuan.** Karena `kunci-main-pemeriksaan` tidak punya bypass, GitHub menahan merge selama pemeriksaan merah atau belum selesai. Jangan memakai pengecualian untuk pull request dari `kerja/`. Setiap pemakaian dicatat di log keputusan dengan tautan pull request-nya.
6. Setelah pull request pemeliharaan dibuat, jangan push lagi, mengubah judul atau uraiannya, menekan "Update branch", atau membukanya kembali. Pemeriksaan menolak semua event itu, juga dari `hidupgroup`, karena data GitHub tidak menyebut siapa yang mengirim setiap commit. Kalau ada yang harus diubah, **atau `main` sudah berubah lebih dahulu**, buat branch baru dari `main` terbaru dan pull request baru. Kalau ada event dari akun selain `hidupgroup`, periksa dulu apakah `kunci-pemeliharaan` masih aktif, lalu buat ulang branch-nya dari `main`. Kalau gangguan itu berulang, keluarkan `denyartech` dari Collaborators sampai penyebabnya jelas.
7. **Peta, `periksa-pr.mjs`, atau workflow pemeriksaan di `main` rusak, atau peta belum menyebut `"pemilik"`:** pemeriksaan menolak semua pull request, termasuk perbaikannya, dan tidak ada yang dapat melewatinya. Hanya untuk keadaan ini, `hidupgroup`:
   1. mencatat alasan dan waktu mulai, lalu mengekspor semua pengaturan dengan `GET` sebagai keadaan **sebelum**;
   2. mengeluarkan `denyartech` dari Collaborators lewat halaman **Settings → Collaborators**, memastikan akun itu tidak ada lagi di daftar, dan membatalkan persetujuan pada pull request yang masih terbuka. Repositori akun pribadi tidak punya hak Read untuk kolaborator. Tanpa langkah ini, akun agent dapat me-merge pull request lain yang sudah disetujui selama pemeriksaan mati;
   3. membaca seluruh isi pull request perbaikan, lalu memeriksanya dari terminal sendiri: peta dengan `periksa-gabung.mjs --check-map --file`, dan skrip dengan menjalankan `periksa-pr.mjs` hasil perbaikan atas branch itu;
   4. mengubah `kunci-main-pemeriksaan` menjadi Disabled lewat halaman **Settings → Rules → Rulesets**, bukan lewat sesi Claude. `kunci-main-riwayat` tetap aktif, sehingga force push dan penghapusan `main` tetap ditolak;
   5. me-merge perbaikan itu saja, lalu segera mengembalikan ruleset ke Active. **Batas waktunya 60 menit** sejak Disabled. Kalau perbaikan belum selesai, aktifkan kembali ruleset dan mulai lagi dari langkah 1;
   6. memastikan pemeriksaan berjalan lagi pada satu pull request, mengekspor pengaturan sebagai keadaan **sesudah**, dan memastikan keduanya sama. Setelah itu `denyartech` diundang kembali, dan nasib pull request lamanya diperiksa;
   7. menyimpan catatan alasan, waktu Disabled, waktu Active, pull request, dan kedua ekspor, lalu meminta sesi utama menyalin catatannya ke `docs/keputusan/log-keputusan.md`.

   Prosedur ini dijalankan satu orang, karena baru ada satu akun manusia. Persetujuan dua orang berlaku setelah ada akun manusia kedua (CR-002 Bagian 4.7).

   Pull request yang masih terbuka diperiksa ulang setelahnya. **Kalau GitHub Actions terganggu, tunggu sampai pulih.** Kalau kuota Actions habis, naikkan anggarannya atau tunggu periode berikutnya; pasang peringatan pemakaian supaya hal itu diketahui lebih awal. Ruleset tidak dimatikan untuk kedua keadaan itu. Rilis plugin baru dicoba di repositori uji sebelum disalurkan, supaya keadaan ini jarang terjadi.
8. **`test-proyek.yml` rusak:** perbaiki lewat jalur pemeliharaan, karena pull request pemeliharaan tidak menjalankan test. Hanya kalau job itu sama sekali tidak dapat berjalan, pakai prosedur butir 7 untuk `kunci-main-test`. `kunci-main-pemeriksaan` tetap aktif.

### G6. Batas

1. Semua sesi cloud memakai satu akun GitHub, dan sesi dapat push ke branch mana pun selain yang dikunci ruleset. Nama branch menunjukkan peran yang dinyatakan, bukan bukti siapa pembuatnya. Agent yang dimanipulasi dapat memakai branch peran lain dan lolos; yang menahannya hanya review dan persetujuan `hidupgroup`.
2. Pada jalur pemeliharaan, isi perubahan hanya diperiksa `hidupgroup`. Commit akun agent hanya ditahan ruleset `kunci-pemeliharaan`: pemeriksaan tidak dapat mengenali commit yang dikirim sebelum pull request dibuat dan tidak tahu apakah ruleset itu aktif.
3. `.mcp.json`, `.gitmodules`, dan `CLAUDE.local.md` tertutup di semua jalur, termasuk jalur pemeliharaan.
4. Pemindai rahasia mengenali pola kunci yang umum dan nama file tertentu. Kata sandi biasa tanpa pola tidak dikenali. Rancangan Gitleaks belum dipasang, sehingga pesan pemeriksaan berbunyi "Gitleaks tidak dijalankan". Isi PDF, dokumen Office, dan arsip tidak terbaca pemindai mana pun; pesan pemeriksaan menyebut nama filenya supaya diperiksa manusia. Setelah Gitleaks dipasang, arsip ditolak. `gradle-wrapper.jar` selalu ditolak, kecuali di `gradle/wrapper/` atau `android/gradle/wrapper/` dari akar repositori dan SHA-256-nya ada di `.claude/tools/gradle-wrapper-sha256.json`. Versi yang lebih baru menunggu daftar itu diperiksa Security & Privacy Engineer, diperbarui di `hidup-sdlc`, dan disalurkan.
5. `pemeriksaan-hidup` tidak menjalankan test aplikasi, karena test menjalankan kode dari pull request. Workflow test tersendiri menunggu uji 25 (G4 butir 10).
6. Log keputusan, catatan pelanggaran, dan laporan review dapat dipalsukan sesi yang dapat menulis ke branch integrasi. Penahannya langkah G3 butir 4.
7. Penggabung area kolaborasi tidak diperiksa di GitHub.
8. Belum ada jalur hotfix, rollback, dan staging, dan baru ada satu akun penyetuju. Batas lengkapnya di CR-002 Bagian 4.7.
