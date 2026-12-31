# Alur Memanggil Agent

Panduan untuk sesi utama (CR-002 Bagian 4.3). Command `hidup` merujuk ke file ini. `<plugin>` dan `<data>` adalah dua folder yang disebutkan command saat meminta panduan ini dibaca.

**Pilih alurnya lebih dahulu:**

- **Repositori proyek**, yaitu repositori proyek baru yang memakai standar ini dan `hidup-sdlc-uji`: ikuti Bagian G (sesi cloud). Dari bagian lain, hanya Bagian B dan C yang ikut dipakai.
- **Repositori `hidup-sdlc` sendiri:** ikuti Bagian A sampai F di sesi lokal Mac.
- **Repositori lain**, termasuk aplikasi yang sudah ada sebelum standar ini, tidak memakai panduan ini.

**Agent hanya membaca.** Baris pertama prompt setiap agent `hidup:*` wajib `MODE: REVIEW`: agent menilai, menjawab, atau mengusulkan, dan hasilnya dikembalikan sebagai teks. Hook mendaftarkan mode itu sebelum agent berjalan dan menolak pemanggilan tanpa baris tersebut. **Mode kerja ditutup** (CR-002 K79 dan K82): `MODE: KERJA` ditolak untuk semua agent, di Mac dan di cloud. File dibuat sesi cloud peran itu (Bagian G1), atau sesi utama di `hidup-sdlc` (Bagian A).

## Branch

Bagian ini untuk `hidup-sdlc` di Mac. Repositori proyek memakai nama branch di Bagian G.

- **Branch integrasi**, misalnya `cr-002`, adalah tempat sesi utama bekerja.
- **`main`** hanya diperbarui lewat pull request yang di-merge manusia (Bagian D).

## A. Mengubah `hidup-sdlc`

1. Sesi utama yang mengubah file, di branch integrasi, sebatas file yang diizinkan Pemilik Standar. Commit, push, dan tag masing-masing membutuhkan izinnya.
2. Agent hanya dipanggil sebagai reviewer (Bagian B). Sesi utama tidak menjadi reviewer atas perubahannya sendiri.
3. `periksa-gabung.mjs --agent ... --merge` tidak dipakai lagi, karena tidak ada hasil agent yang digabungkan. `--pending` dan `--check-map` tetap dipakai.
4. **Hook hanya menjaga reviewer kalau plugin yang terpasang di komputer itu sudah memuatnya.** Plugin versi 0.1.2 tidak memuat hook. Selama versi itu yang terpasang, larangan menulis hanya berupa instruksi: tulis larangan itu di prompt reviewer, lalu bandingkan sebelum dan sesudah review: `git status`, `HEAD`, semua branch dan tag (`git for-each-ref`), serta daftar dan hash semua file, termasuk yang diabaikan git. `git status` saja tidak memperlihatkan commit, perubahan di branch lain, atau file seperti `.env`.

## B. Mode review

1. Panggil reviewer dengan baris pertama `MODE: REVIEW`, tanpa `isolation`. Write, Edit, MultiEdit, NotebookEdit, dan Bash ditolak, termasuk untuk reviewer yang perannya sama dengan pembuat. Agent yang punya Bash tidak mendapat Grep dan Glob dari Claude Code, termasuk `Explore`. Kalau reviewer perlu mencari file, sesi utama yang mencarinya dan mengirim daftar path.
2. Pengujian yang membutuhkan Bash dijalankan lebih dahulu sebagai tugas pembuat (Bagian G1), atau oleh sesi utama di `hidup-sdlc`. Hasilnya menjadi bahan review.
3. Reviewer mengembalikan laporan sebagai teks. Sesi utama menyimpannya tanpa mengubah isi di `docs/review/<tanggal>-<objek>-<peran>.md`, misalnya `2026-12-23-prd-qa-engineer.md`, dan mengakhirinya dengan baris baru. Salin **seluruh** jawaban akhirnya, mulai dari baris `Skill dimuat:`, dengan tool Write. Jangan memperbaiki salah ketik, merapikan tabel, atau menambah judul: satu kata yang berbeda membuat bukti skill-nya tidak cocok.
4. Catat SHA-256 isi laporan sebagai baris terakhir file yang sama:

   ```bash
   f="docs/review/<tanggal>-<objek>-<peran>.md"; printf 'SHA-256 isi di atas baris ini: %s\n' "$(shasum -a 256 < "$f" | cut -d' ' -f1)" >> "$f"
   ```

   Pemeriksaannya: `sed '$d' "$f" | shasum -a 256` harus menghasilkan nilai yang sama.
5. Laporan yang sudah tersimpan tidak diubah lagi.
6. **Sesudah perbaikan,** panggil reviewer yang **sama** dengan SendMessage, atau reviewer baru dari peran yang sama kalau itu tidak dapat dilakukan. Kirim nomor temuan, tanggapan pembuat, dan daftar file yang berubah.
   - Penilaian per temuan (ronde 2) masuk ke notulen, dengan kata-kata reviewer sendiri.
   - Laporan lengkap yang diminta ulang, misalnya karena bukti skill-nya hilang, disimpan sebagai file baru: `docs/review/<tanggal>-<objek>-ulang-<peran>.md`.
7. **Notulen** (`docs/review/<tanggal>-<objek>-notulen.md`) ditulis Delivery PM atau Technical Writer sebagai tugas pembuat, bukan oleh sesi utama atau reviewer. Di `hidup-sdlc`, sesi utama yang menulisnya. Sesi utama menyerahkan tanggapan dan penilaian sebagai teks di prompt-nya. Review belum selesai sebelum notulennya ada.
8. Saat reviewer berhenti, hook mencocokkan pemanggilan tool `Skill` di transkripnya dengan baris pertama hasilnya, `Skill dimuat: <daftar>`, dan dengan daftar "Wajib" di bagian "Skill yang dimuat sebelum bekerja" pada file agent. Skill wajib yang tidak dimuat, skill yang ditulis tetapi tidak dimuat, skill yang dimuat tetapi tidak ditulis, dan baris yang tidak ada dicatat di `docs/review/proses/pelanggaran-akses.md`. Penutupan gerbang tertahan sampai Pemilik proyek memutuskan. Keputusannya ditulis di baris "Keputusan Pemilik proyek" pada catatan itu, lalu di-commit.

## C. Sebelum menutup gerbang atau review

Untuk review:

```bash
node "<plugin>/tools/periksa-gabung.mjs" --pending
```

Untuk gerbang:

```bash
node "<plugin>/tools/periksa-gabung.mjs" --data "<data>" --pending --gate <n>
```

Kode keluar selain 0 berarti gerbang atau review belum boleh ditutup. Kode 1 berarti masih ada pelanggaran yang belum diputuskan Pemilik proyek, penggabungan yang ditolak, atau catatan yang belum di-commit. Kode 3 berarti ada masalah pada laporan review gerbang.

**Tanpa `--gate`, perintah itu hanya membaca catatan pelanggaran.** SHA-256 laporan, bukti skill, dan ada tidaknya notulen tidak diperiksanya. Untuk review di luar gerbang, sesi utama memeriksa sendiri sebelum menyatakan selesai: setiap laporan cocok dengan SHA-256-nya (Bagian B butir 4), dan notulennya ada di branch integrasi.

Pemeriksaan laporan gerbang berjalan sebagai berikut:

1. Bagian "Laporan review" di `docs/review/G<n>-kriteria.md` memuat setiap laporan agent tim yang belum ada di `main`, dengan keterangan dipakai atau tidak dipakai beserta alasannya. Laporan baru yang tidak terdaftar menahan gerbang.
2. Setiap laporan yang dipakai harus cocok dengan SHA-256 di baris terakhirnya dan dengan catatan bukti skill yang dibuat hook saat reviewer selesai. Perbedaan spasi dan baris baru diabaikan; perbedaan lain berarti isi file bukan hasil yang dikembalikan reviewer.
3. Laporan tanpa catatan yang cocok, atau dengan catatan berisi ketidakcocokan, menahan gerbang, juga setelah Pemilik proyek memutuskan catatan pelanggarannya. Kalau isi berubah saat disimpan, simpan ulang hasil aslinya. Selain itu, lanjutkan reviewer yang sama dengan SendMessage dan minta laporan lengkapnya lagi, atau ulangi review dengan agent baru.
4. Laporan hasil ulangan disimpan sebagai file baru, `docs/review/<tanggal>-<objek>-ulang-<peran>.md`. Laporan lama tidak diubah dan didaftarkan sebagai tidak dipakai, dengan alasannya.
5. Laporan yang bukan dari agent tim, misalnya pendapat model AI lain, tidak punya catatan bukti skill. Pemeriksaan menyebutkannya supaya Pemilik proyek mengetahuinya.

## D. Dari branch integrasi ke `main`

Untuk `hidup-sdlc`. Repositori proyek memakai Bagian G3.

1. Lakukan hanya setelah Pemilik Standar menyetujuinya dan pemeriksaan Bagian C lolos. Merge ke `main` juga dapat membawa versi baru ke plugin yang terpasang dari repositori ini, jadi sebutkan akibat itu saat meminta persetujuan.
2. Buat pull request dari branch integrasi ke `main` setelah push-nya disetujui. Kalau `git push` atau `gh` tertahan di sesi, berikan perintahnya kepada pengguna untuk dijalankan sendiri.
3. Manusia yang me-merge pull request itu dengan merge commit, bukan squash atau rebase, supaya SHA commit yang dirujuk dokumen tetap ada.
4. Minta pengguna memperbarui `main` lokal sendiri dengan mengetik `! git fetch origin main:main`. Setelah itu sesi utama menjalankan `git merge --ff-only main` di branch integrasi dan melanjutkan pekerjaan.

## E. Batas

Hook hanya memberi peringatan dini. Di repositori proyek, bukti bahwa file tidak berubah di luar wewenang adalah pemeriksaan di GitHub (Bagian G3). Di `hidup-sdlc` buktinya perubahan yang dibaca Pemilik Standar sebelum merge. Sesi utama tidak dibatasi mekanisme ini, dan pembacaan file tidak dibatasi. Agent di luar tim, misalnya `general-purpose`, yang dipanggil tanpa `MODE: REVIEW` tidak ditahan hook; pakai baris itu juga untuk mereka.

Pencocokan skill membuktikan bahwa skill dipanggil dan berhasil dimuat, bukan bahwa isinya diikuti. Catatan bukti skill yang tidak ada menahan penutupan gerbang yang memakai laporan reviewer itu. Penutupan `/hidup:review` di luar gerbang hanya tertahan oleh ketidakcocokan yang tercatat, bukan oleh catatan yang tidak ada. Catatan itu tersimpan di folder data plugin pada komputer tempat agent berjalan, sehingga gerbang ditutup dari komputer yang sama; di komputer lain, laporannya dianggap tidak punya bukti. Apakah semua reviewer wajib sudah memberi laporan, dan apakah alasan "tidak dipakai" layak, tetap diperiksa manusia.

## F. Pemulihan peta akses

Pakai bagian ini di `hidup-sdlc` kalau peta di `main` hilang, rusak, atau memiliki kepemilikan yang tumpang tindih. Repositori proyek memakai G5 butir 4 atau 7. Tandanya: `node "<plugin>/tools/periksa-gabung.mjs" --check-map` keluar dengan kode selain 0.

1. Hentikan pemanggilan agent sampai peta kembali sah.
2. Cari penyebabnya dengan `git log -p refs/heads/main -- .claude/hidup-akses.json`. Laporkan perubahan yang tidak dikenal kepada Pemilik proyek sebelum melanjutkan.
3. Commit pekerjaan di branch integrasi, lalu buat branch tersendiri dari `main`, misalnya `pemulihan-peta`. Jangan memakai branch integrasi, karena pekerjaan yang belum disetujui akan ikut masuk ke `main`.
4. Dengan tool Write, tulis ulang `.claude/hidup-akses.json` dari template plugin yang versinya terkunci, `<plugin>/skills/dokumentasi/templates/hidup-akses.json`. Jangan memperbaiki peta yang rusak dan jangan memakai salinan di folder kerja. Isi folder proyek menurut ketetapan yang tercatat di `docs/keputusan/log-keputusan.md`; tanyakan yang tidak tercatat kepada Pemilik proyek.
5. Periksa hasilnya, dan perbaiki sampai kode keluarnya 0:

   ```bash
   node "<plugin>/tools/periksa-gabung.mjs" --check-map --file .claude/hidup-akses.json
   ```

6. Tunjukkan perbedaannya dengan template dan dengan peta sah terakhir di riwayat `main`, lalu minta persetujuan Pemilik proyek. Catat kutipan persetujuannya di `docs/keputusan/log-keputusan.md`.
7. Commit hanya peta dan log keputusan, lalu buat pull request ke `main` setelah Pemilik proyek menyetujui push-nya. Pull request itu di-merge manusia dengan merge commit.
8. Minta pengguna mengetik `! git fetch origin main:main`, lalu pastikan peta di `main` sah dengan `node "<plugin>/tools/periksa-gabung.mjs" --check-map`. Kembali ke branch integrasi dan gabungkan `main` ke sana.
9. Panggil ulang reviewer yang laporannya belum tersimpan.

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

### Nama sesi

Pemilik proyek berpindah di antara beberapa sesi, jadi setiap sesi punya satu nama tetap: `[<proyek>] SESI UTAMA` atau `[<proyek>] SESI <peran>`, misalnya `[kasir] SESI product-manager`.

- Baris pertama setiap prompt dan setiap jawaban akhir adalah nama itu. Kalau judul sesi di layar tidak mengikutinya, Pemilik proyek menggantinya sendiri.
- Kalau ada yang harus ditempel atau diketik Pemilik proyek, baris terakhir jawaban menyebut tujuannya: `Berikutnya: tempel ini di [<proyek>] SESI <nama>`, tepat sesudah blok yang harus disalin. Satu blok untuk satu sesi. Kalau tidak ada, tulis `Berikutnya: tidak ada yang perlu ditempel`, lalu apa yang ditunggu.

### G1. Tugas pembuat

1. **Pemilik proyek atau orang yang ditunjuknya** memulai satu sesi cloud untuk setiap tugas pembuat. Sesi utama tidak dapat memulainya, karena semua tool `mcp__` ditolak; sesi utama hanya menyiapkan teks prompt-nya, lalu berhenti dan menunggu. Setiap sesi:
   - memakai **satu repositori saja**. Pada sesi dengan beberapa repositori, Claude Code tidak membaca hook dan aturan izin di `.claude/settings.json`;
   - dimulai dari **`main`**, bukan dari branch kerja, karena pengaturan dibaca dari branch tempat sesi dimulai;
   - lolos pemeriksaan tool dan server MCP di G4 butir 11 sebelum mulai bekerja.
2. Sesi itu sendiri yang bekerja sebagai peran tersebut. Jangan memanggil agent `MODE: KERJA` di dalamnya: hook menolaknya. Pakai prompt awal seperti ini, dengan `--lanjut` hanya kalau branch peran itu sudah ada dan memang diteruskan:

   ```text
   [<proyek>] SESI <peran>
   Kamu bekerja sebagai <peran> untuk proyek <proyek>. Baca .claude/agents/<peran>.md dan muat semua skill wajibnya sebelum bekerja.
   Sebelum itu, sebutkan semua tool, server MCP, skill, agent, dan command dari luar .claude/ menurut Bagian G4 butir 11 di .claude/tools/alur-agent.md. Berhenti kalau ada yang tidak dibolehkan.
   Tugas: <tugas dan file yang harus dihasilkan>.
   Siapkan sesi dengan: node ".claude/tools/siapkan-sesi.mjs" --proyek <proyek> --peran <peran>
   Kerjakan di branch kerja/<proyek>/<peran> dan ubah hanya file milik peranmu. Ikuti Bagian G1.
   Izin Pemilik proyek: commit dan push ke branch kerja/<proyek>/<peran> untuk tugas ini, kalau pemeriksaan sebelum push lolos. Izin ini tidak mencakup branch lain, pull request, atau merge.
   Awali jawaban akhir dengan [<proyek>] SESI <peran>, dan akhiri dengan baris "Berikutnya: ..." menurut Bagian G.
   ```

   Baris izin hanya ditulis kalau Pemilik proyek sudah memberikannya (G2 butir 1), dan disalin persis dari panduan ini. Pemilik proyek membacanya sebelum menempel. Prompt yang ditempel Pemilik proyek sendiri di sesi itu adalah izinnya.
3. **Siapkan sesi** dengan satu perintah. Untuk tugas baru:

   ```bash
   node ".claude/tools/siapkan-sesi.mjs" --proyek <proyek> --peran <peran>
   ```

   Untuk meneruskan branch peran yang sudah ada:

   ```bash
   node ".claude/tools/siapkan-sesi.mjs" --proyek <proyek> --peran <peran> --lanjut
   ```

   Skrip itu mengambil keadaan terbaru dari GitHub, memeriksa bahwa pengaturan sama dengan `main`, pindah ke branch peran, menggabungkan `main` dan branch integrasi, memperbarui `main` lokal, lalu memeriksa pengaturan **sekali lagi**. Pemeriksaan kedua diperlukan karena hook dibaca dari branch yang sedang dibuka, sehingga branch lama membawa hook lama. Skrip tidak pernah push. Kalau berhenti atau gagal, skrip mengembalikan sesi ke branch semula, kecuali saat konfliknya hanya dengan branch integrasi.

   | Kode | Arti | Tindakan |
   | --- | --- | --- |
   | 0 | Keluaran diawali `SIAP` | Mulai bekerja |
   | 1 | `BERHENTI`: pengaturan berbeda, ada konflik, atau branch bernama sama sudah ada dari pekerjaan lama | Jangan bekerja dan jangan push. Laporkan pesannya apa adanya. **Jangan menambahkan `--lanjut` sendiri** untuk melewati penolakan branch lama; itu diputuskan Pemilik proyek. Konflik dengan branch integrasi di file milik peran sendiri boleh diselesaikan menurut pesannya |
   | 2 | `GAGAL`, misalnya GitHub tidak terjangkau | Laporkan, lalu ulangi setelah penyebabnya selesai |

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

1. Sesi utama juga berjalan di cloud, dimulai dari `main`, dan lolos pemeriksaan di G4 butir 11. Pemilik proyek memulainya dengan prompt seperti ini:

   ```text
   [<proyek>] SESI UTAMA
   Kamu sesi utama proyek <proyek>. Baca .claude/tools/alur-agent.md Bagian B, C, dan G.
   Sebelum bekerja, sebutkan semua tool, server MCP, skill, agent, dan command dari luar .claude/ menurut Bagian G4 butir 11. Berhenti kalau ada yang tidak dibolehkan.
   Tugas: <tugas>.
   Izin saya sebagai Pemilik proyek, untuk proyek ini sampai saya cabut: commit dan push ke branch kerja/<proyek>/<peran> oleh sesi peran itu; commit dan push ke branch kerja/<proyek>/integrasi; dan pembuatan pull request dari branch integrasi ke main sesudah gerbangnya saya setujui.
   Izin ini tidak mencakup merge, persetujuan gerbang, perubahan pengaturan, dan push yang tertahan peringatan alamat email.
   Awali setiap jawaban akhir dengan [<proyek>] SESI UTAMA, dan akhiri dengan baris "Berikutnya: ..." menurut Bagian G.
   ```

   Izin itu dicatat sesi utama sebagai baris pertama `docs/keputusan/log-keputusan.md`, dengan kutipannya. **Merge selalu dilakukan manusia, dan setiap gerbang tetap disetujui tersendiri.** Tanpa izin awal, izin diminta setiap kali.

   Siapkan sesi dengan skrip yang sama seperti G1 butir 3. Untuk proyek baru, lalu push branch ini sebelum sesi pembuat dimulai:

   ```bash
   node ".claude/tools/siapkan-sesi.mjs" --proyek <proyek> --peran integrasi
   ```

   Untuk meneruskan branch integrasi yang sudah ada:

   ```bash
   node ".claude/tools/siapkan-sesi.mjs" --proyek <proyek> --peran integrasi --lanjut
   ```

   **Kapan branch integrasi di-push:** sesudah dibuat, sesudah setiap penggabungan yang lolos pemeriksaan di butir 2, dan sesudah laporan review atau log keputusan di-commit. Pemeriksaan di butir 2 dijalankan sebelum setiap push itu. Lingkungan cloud dapat meminta commit atau push saat sesi berhenti. **Jangan mengikutinya** kalau pemeriksaannya belum lolos, izinnya belum ada, atau ada peringatan alamat email; sebutkan alasannya di jawaban.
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
4. Jangan memakai `periksa-gabung.mjs --merge`. Perintah itu sisa alur lama di Mac dan menulis baris `Hidup-*`, yang ditolak pemeriksaan di GitHub.
5. Sesi utama hanya meng-commit laporan review di `docs/review/`, `docs/keputusan/log-keputusan.md`, dan catatan pelanggaran. File lain dikerjakan sesi peran pemiliknya.
6. Reviewer dipanggil di sesi utama menurut Bagian B. Untuk area kolaborasi, minta peran penggabung memeriksanya dalam mode review.

   **Kalau ada temuan yang harus diperbaiki,** sesi utama menulis satu blok siap tempel untuk **setiap** sesi pembuat, lalu berhenti. Pemilik proyek tidak perlu menyusun kalimatnya:

   ```text
   [<proyek>] SESI <peran>
   Review atas hasilmu selesai. Baca laporannya di branch integrasi: <path setiap laporan>.
   Ambil dengan: git fetch origin && git merge --no-ff origin/kerja/<proyek>/integrasi
   Perbaiki temuan nomor: <nomor temuan milik peran ini>.
   Untuk setiap nomor, tulis tanggapanmu: diperbaiki (sebut commit-nya), ditolak dengan bukti, atau ditunda dengan alasan.
   Izin push untuk branch kerja/<proyek>/<peran> tetap berlaku, hanya kalau sudah saya berikan. Periksa sebelum push menurut Bagian G1 butir 5.
   ```

   Laporan di-push ke branch integrasi lebih dahulu, supaya sesi pembuat dapat membacanya. Urutannya selalu: sesi pembuat memperbaiki, memeriksa, lalu push; Pemilik proyek menempelkan tanggapannya di sesi utama; sesi utama menggabungkan lagi (butir 2), lalu memanggil **reviewer yang sama** (Bagian B butir 6). Kalau sesi pembuat yang lama sudah tidak ada, blok itu ditempel di sesi baru dengan prompt G1 butir 2 dan `--lanjut`.
7. Sebelum gerbang, jalankan pemeriksaan Bagian C dengan `<data>` = `$HOME/.claude/hidup-data`. Catatan bukti skill hanya ada di VM sesi itu, sehingga review dan pemeriksaan gerbang dijalankan di sesi utama yang sama. VM yang lama dijeda dapat diganti, dan buktinya ikut hilang; review yang buktinya hilang diulang.

### G3. Pull request dan merge

1. Hasil kerja masuk ke `main` pada dua waktu, dan keduanya dengan persetujuan Pemilik proyek (Piagam 6.4 butir 4):
   - **saat gerbang ditutup**, untuk dokumen dan hasil yang disetujui di gerbang itu;
   - **setelah gerbang internal sebuah user story ditutup** Delivery PM (Piagam 5.7), untuk kode dan dokumen user story itu. Masuk ke `main` berarti siap di-deploy ke staging, bukan ke produksi.

   Izin membuat pull request boleh diberikan sekali di awal (G2 butir 1), tetapi pembuatannya tetap menunggu salah satu waktu di atas. Izin awal itu hanya untuk gerbang yang disetujui Pemilik proyek; untuk user story, izinnya diminta tersendiri. **Sesi utama** yang membuatnya dari `kerja/<proyek>/integrasi` ke `main`, sehingga pembuatnya akun agent (`denyartech`). Jangan meminta `hidupgroup` membuatnya: pemeriksaan menolak pull request `kerja/` buatan akun itu. Pada pull request buatan `hidupgroup`, GitHub tidak menagih persetujuan code owner, dan persetujuan `denyartech` **tetap dihitung**.

   Di sesi cloud, `gh api` adalah satu-satunya caranya. `gh pr` dan `gh issue` ditolak proxy GitHub sesi itu. Tulis isi pull request ke file di luar repositori, supaya tanda kutip di teksnya tidak merusak perintah:

   ```bash
   gh api --method POST repos/<owner>/<repo>/pulls -f title='<judul>' -f head='kerja/<proyek>/integrasi' -f base=main -F body=@<file> --jq '.number, .user.login'
   ```

   Pull request yang sudah terbuka dicari dengan `gh api --paginate 'repos/<owner>/<repo>/pulls?state=open' --jq '.[] | [.number, .head.ref] | @tsv'`.
2. Workflow `pemeriksaan-hidup` memeriksa setiap commit memakai skrip dan peta di `main`. Pesan lolos menyebut SHA `main` yang dipakai. Sesi utama membaca hasilnya dengan `gh api --paginate repos/<owner>/<repo>/commits/<SHA>/check-runs --jq '.check_runs[] | [.name, .status, .conclusion, .app.slug, .app.id] | @tsv'`. Yang sah hanya baris `pemeriksaan-hidup` dengan `completed`, `success`, `github-actions`, dan `15368`; status bernama sama dari aplikasi lain tidak dihitung. Review dibaca dengan `gh api --paginate repos/<owner>/<repo>/pulls/<nomor>/reviews --jq '.[] | [.user.login, .state, .commit_id, .submitted_at] | @tsv'`. `commit_id` saja tidak cukup: sesudah branch diperbarui dengan `main`, GitHub memindahkannya ke commit baru. Bandingkan `submitted_at` dengan waktu push terakhir; persetujuan yang lebih lama hanya sah kalau push sesudahnya tidak mengubah isi (butir 3).
3. Kalau `main` berubah, GitHub menahan merge sampai branch diperbarui. **Sesi utama** yang memperbaruinya: `git fetch origin main:main`, lalu `git merge --no-ff origin/main`, periksa, dan push. Pemeriksaan berjalan lagi. Persetujuan `hidupgroup` tetap berlaku selama isi pull request tidak berubah, dan batal begitu isinya berubah (uji 16 dan 27). **Jadi persetujuan yang batal sesudah pembaruan berarti isinya berubah: baca lagi seluruh perubahannya, bukan hanya commit terakhir.**

   `hidupgroup` tidak menekan "Update branch" pada pull request `kerja/`. GitHub tidak menghitung tombol itu sebagai push terakhir (uji 15b), jadi menekannya tidak merusak persetujuan, tetapi pembaruan oleh sesi utama tetap dipakai supaya pemeriksaan sebelum push ikut dijalankan. Jangan memakai pengecualian admin untuk pull request `kerja/`.
4. Manusia memeriksa pull request, menyetujuinya dengan akun `hidupgroup`, lalu me-merge dengan merge commit. Daftar centangnya, dengan baris terakhir diulang tepat sebelum merge:

   - [ ] **Pembuat:** akun agent (`denyartech`), dan tujuannya `main`.
   - [ ] **Hasil pemeriksaan:** `pemeriksaan-hidup` hijau pada commit terakhir. Buka log-nya dan baca pesan lolosnya, termasuk nama file yang tidak terbaca pemindai.
   - [ ] **Daftar file:** semuanya memang diminta, dan perubahannya sudah dibaca.
   - [ ] **Kutipan persetujuan:** setiap kutipan persetujuan baru di `log-keputusan.md` dan catatan pelanggaran memang pernah ditulis Pemilik proyek.
   - [ ] **Nama orang:** tidak ada di file, pesan commit, judul, dan uraian. Pemeriksaan tidak mengenalinya.
   - [ ] **Alamat email:** cari alamat email orang di perubahan file, pesan commit, serta judul dan uraian pull request. Setiap file dan SHA commit yang disebut log punya baris izin di `docs/keputusan/log-keputusan.md`.
   - [ ] **Nama penyetuju:** `hidupgroup`. Tulisan "Approved" saja tidak cukup, karena persetujuan akun lain juga menampilkannya.

   Kalau satu baris tidak terpenuhi, jangan menyetujui dan jangan me-merge. Sesi agent dapat menulis file log itu, jadi kalau pemegang `hidupgroup` bukan Pemilik proyek, tanyakan kutipannya langsung kepadanya di luar sesi Claude.
5. Sesi Claude tidak menyetujui dan tidak me-merge. Kalau ruleset `kunci-main-merge` terpasang (G4 butir 4), GitHub menolak merge oleh akun agent, juga sesudah `hidupgroup` menyetujui. Tanpa ruleset itu larangan ini hanya aturan kerja. Dalam kedua keadaan, merge tidak boleh memicu deploy.
6. **Merilis dan men-deploy** hanya dilakukan `hidupgroup`, dari akunnya sendiri dan setelah Gerbang 5 disetujui. Di halaman Releases, buat rilis baru dengan tag baru `v<angka>.<angka>.<angka>` dan target `main`. Tag dengan akhiran, misalnya `v1.2.0-rc.1`, tidak masuk ke produksi. Sebelum menerbitkan, pastikan commit terakhir `main` adalah merge yang sudah diperiksa. Jangan menerbitkan draf buatan akun lain dan jangan memberi tag pada commit di branch kerja: workflow deploy dibaca dari commit yang diberi tag. Sesi Claude tidak membuat tag, rilis, atau re-run.

### G4. Pengaturan GitHub yang dibutuhkan

Diatur manusia dengan akun `hidupgroup`. Tanpa pengaturan ini, hasil pemeriksaan dapat dilewati atau dipalsukan. Isi lengkap setiap pengaturan ada di `tools/pengaturan-github/` pada repositori `hidup-sdlc`, beserta urutan penerapannya. File itu acuan: ekspor pengaturan repositori dibandingkan dengannya setelah diterapkan, lalu pada setiap tinjauan hak akses triwulanan (Piagam 6.10). Pemegang `hidupgroup` yang membandingkannya dan mencatat hasilnya di log keputusan.

1. **Actions → Policies:** izinkan event `pull_request_target` hanya untuk `.github/workflows/pemeriksaan-hidup.yml`, dan jangan mengizinkan event lain. Repositori publik memblokir event ini secara bawaan. Membatasi event juga mencegah agent menjalankan workflow buatannya sendiri dari branch kerja.
2. **Actions → General:** izinkan hanya action milik GitHub, wajibkan kunci ke SHA commit lengkap, token workflow hanya baca, dan Actions tidak boleh menyetujui pull request.
3. **Ruleset `main` pertama, `kunci-main-pemeriksaan`, tanpa bypass:** wajibkan `pemeriksaan-hidup` dengan sumber **GitHub Actions**, wajibkan branch memuat `main` terbaru (Require branches to be up to date), dan tolak force push serta penghapusan. Tanpa sumber, akun mana pun yang punya hak tulis dapat membuat status dengan nama yang sama. Daftar bypass dibiarkan **kosong**, sehingga admin pun tidak dapat me-merge saat pemeriksaan merah. Ruleset kecil `kunci-main-riwayat`, juga tanpa bypass, mengulang penolakan force push dan penghapusan, supaya keduanya tetap berlaku kalau `kunci-main-pemeriksaan` dimatikan sementara (G5 butir 7).
4. **Ruleset `main` kedua, `kunci-main-persetujuan`:** wajibkan pull request dengan satu persetujuan, review dari code owner, persetujuan atas push terakhir (Require approval of the most recent reviewable push), pembatalan persetujuan lama saat ada commit baru, dan merge commit sebagai satu-satunya cara merge. Biarkan persetujuan tambahan untuk pull request Copilot tanpa pemilik (`require_extra_approval_for_unattributed_changes`) tetap aktif. Isi bypass hanya dengan peran **Repository admin**, lalu ubah "Always allow" menjadi **For pull requests only**. Jangan menambahkan peran, tim, atau aplikasi lain.

   **Ruleset `main` ketiga, `kunci-main-merge`:** aturan `update` (Restrict updates), sehingga hanya admin repositori yang dapat me-merge. Bypass-nya hanya peran **Repository admin** dengan mode **Exempt**. Ruleset ini berdiri sendiri: jangan memindahkan aturannya ke ruleset lain, karena admin lalu ikut terkecuali dari pemeriksaan wajib.
5. **Ruleset branch pemeliharaan, `kunci-pemeliharaan` (K8):** hanya admin repositori yang boleh membuat, mengubah, dan menghapus branch pemeliharaan, sehingga akun agent tidak dapat menaruh commit di sana.

   | Bagian | Isi |
   | --- | --- |
   | Status | Active |
   | Target | `refs/heads/pemeliharaan/**` (di halaman GitHub: `pemeliharaan/**`) |
   | Aturan | `creation` (Restrict creations), `update` (Restrict updates), `deletion` (Restrict deletions), `non_fast_forward` (Block force pushes) |
   | Bypass | hanya `RepositoryRole` admin (Repository admin), `bypass_mode` `always` (Always allow) |

   Bypass di sini harus `always`, bukan mode khusus pull request seperti pada `main`, karena `hidupgroup` perlu push langsung ke branch pemeliharaan. Aktifkan sebelum branch `pemeliharaan/` pertama dibuat. Kalau branch seperti itu sudah ada sebelum ruleset aktif, hapus dan buat ulang dari `main`.
6. **Ruleset tag, `kunci-tag-rilis`:** hanya admin repositori yang boleh membuat, memindahkan, dan menghapus tag `v*`.
7. **CODEOWNERS** dari template memuat `* @hidupgroup`, sehingga pada pull request buatan akun agent hanya persetujuan `hidupgroup` yang memenuhi syarat, untuk semua file. File ini hanya berlaku kalau review code owner diwajibkan (butir 4). **Pada pull request buatan `hidupgroup` syarat itu tidak ditagih,** dan persetujuan akun agent sudah memenuhi jumlah persetujuan yang diminta. Penahannya: pemeriksaan menolak pull request `kerja/` buatan `hidupgroup`, `kunci-main-merge` menahan merge akun agent, dan persetujuan akun lain dibatalkan sebelum merge pemeliharaan (G5 butir 4).
8. Status check baru diwajibkan setelah workflow-nya ada di `main`.

   **Pengaturan repositori:** auto-merge dan wiki dimatikan, merge queue tidak dipakai, dan daftar deploy key kosong. Rahasia dan variabel tingkat repositori juga kosong. Semuanya diperiksa dengan `GET` sebelum setiap rilis; perintahnya di README `tools/pengaturan-github/`.
9. **Workflow deploy** hanya berjalan dari rilis yang diterbitkan `hidupgroup` pada tag `v*` (G3 butir 6), dengan environment yang hanya menerima tag `v*`. Rahasianya hanya ada di environment itu; rahasia dan variabel di tingkat repositori harus kosong, karena akun agent mungkin dapat membuatnya. Rancangan dan urutan pemasangannya ada di `tools/pengaturan-github/`. Jangan memasangnya di mana pun sebelum uji 18b dan 18c terbukti (K76), karena akun agent belum terbukti tidak dapat memindahkan tag. Sesudah itu, pasang di `hidup-sdlc-uji` dengan rahasia palsu untuk uji 24, dan di repositori aplikasi setelah uji 24 lulus.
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
   5. Pastikan `pemeriksaan-hidup` lulus pada commit terakhir. Lalu, tepat sebelum merge, baca semua review:

      ```bash
      gh api --paginate "repos/<owner>/<repo>/pulls/<nomor>/reviews" --jq '.[] | [.id, .user.login, .state, .commit_id, .submitted_at] | @tsv'
      ```

      Keluaran yang benar **kosong**. Kalau ada `APPROVED` dari akun lain, **berhenti**: buka pull request itu, pilih **Dismiss review** pada persetujuan tersebut, isi alasannya, lalu jalankan perintah itu lagi sampai tidak ada `APPROVED`. Catat akun dan waktunya di log keputusan, dan cari tahu mengapa akun itu menyetujui. Tanpa langkah ini halaman pull request tampak "Approved", dan merge-nya tidak tercatat sebagai pengecualian admin. Perintah yang gagal bukan berarti kosong. **Penahannya hanya langkah ini:** GitHub sendiri tidak menolak persetujuan akun agent di jalur pemeliharaan (SD-001, masih terbuka).
   6. Merge dengan merge commit memakai pengecualian admin (G4 butir 4). Pengecualian dibutuhkan karena GitHub tidak menerima persetujuan dari pembuat pull request itu sendiri. Kalau halaman **tidak** menawarkan pengecualian, ada persetujuan yang terlewat: jangan me-merge, dan ulangi langkah 5.
5. **Pengecualian admin hanya menggantikan persetujuan.** Karena `kunci-main-pemeriksaan` tidak punya bypass, GitHub menahan merge selama pemeriksaan merah atau belum selesai. Jangan memakai pengecualian untuk pull request dari `kerja/`. Setiap pemakaian dicatat di log keputusan dengan tautan pull request-nya.
6. Setelah pull request pemeliharaan dibuat, jangan push lagi, mengubah judul atau uraiannya, menekan "Update branch", atau membukanya kembali. Pemeriksaan menolak semua event itu, juga dari `hidupgroup`, karena data GitHub tidak menyebut siapa yang mengirim setiap commit. Kalau ada yang harus diubah, **atau `main` sudah berubah lebih dahulu**, buat branch baru dari `main` terbaru dan pull request baru. Kalau ada event dari akun selain `hidupgroup`, periksa dulu apakah `kunci-pemeliharaan` masih aktif, lalu buat ulang branch-nya dari `main`. Kalau gangguan itu berulang, keluarkan `denyartech` dari Collaborators sampai penyebabnya jelas.
7. **Peta, `periksa-pr.mjs`, atau workflow pemeriksaan di `main` rusak, atau peta belum menyebut `"pemilik"`:** pemeriksaan menolak semua pull request, termasuk perbaikannya, dan tidak ada yang dapat melewatinya. **Jangan memakainya kalau Gitleaks, atau pemindai lain, menolak isi yang ternyata bukan rahasia**: pemeriksaannya tidak rusak. Tutup pull request itu dan ubah isinya, atau tunggu rilis plugin baru. Hanya untuk pemeriksaan yang rusak, `hidupgroup`:
   1. menyiapkan jalannya **sebelum** apa pun diubah. Buka **Settings → Collaborators** dan halaman ruleset `kunci-main-pemeriksaan`, supaya kode verifikasi yang diminta GitHub lewat email tidak muncul saat ruleset mati. Catat alamat halaman ruleset itu, dan pastikan halaman yang sama dapat dibuka dari ponsel untuk berjaga-jaga kalau komputer mati. Lalu catat alasan dan waktu mulai, dan ekspor semua pengaturan dengan `GET` sebagai keadaan **sebelum**;
   2. mengeluarkan `denyartech` dari Collaborators (ikon tempat sampah merah, **Remove**), memastikan akun itu tidak ada lagi di daftar, dan membatalkan persetujuan pada pull request yang masih terbuka. Repositori akun pribadi tidak punya hak Read untuk kolaborator. Kalau `kunci-main-merge` belum terpasang, tanpa langkah ini akun agent dapat me-merge pull request lain yang sudah disetujui selama pemeriksaan mati; kalau sudah terpasang, langkah ini lapisan kedua;
   3. membaca seluruh isi pull request perbaikan, lalu memeriksanya dari terminal sendiri: peta dengan `periksa-gabung.mjs --check-map --file`, skrip dengan menjalankan `periksa-pr.mjs` hasil perbaikan atas branch itu, dan workflow dengan mencocokkan SHA-256 isinya terhadap versi terakhir yang diketahui baik, yaitu templat di rilis plugin yang terpasang. Persetujuan atas perbaikan itu ditulis **sebelum** langkah 4;
   4. memastikan ruleset lain aktif, termasuk `kunci-main-merge`, dan mencatat commit terakhir `main`. Lalu, di halaman ruleset `kunci-main-pemeriksaan`, bukan lewat sesi Claude: **Enforcement status** menjadi Disabled, **Save changes**, dan tunggu tulisan "Ruleset updated". `kunci-main-riwayat` tetap aktif, sehingga force push dan penghapusan `main` tetap ditolak. Pastikan `main` belum bergerak, karena keharusan memuat `main` terbaru ikut mati;
   5. me-merge perbaikan itu saja, lalu segera mengembalikan **Enforcement status** ke Active dan menekan **Save changes**. **Batas waktunya 60 menit** sejak Disabled. Mengembalikan ke Active selalu didahulukan: kalau perbaikan belum selesai, atau ada yang tidak sesuai, aktifkan dahulu lalu mulai lagi dari langkah 1. Waktu Disabled dan Active dibaca dari riwayat ruleset, bukan dari ingatan:

      ```bash
      gh api --paginate "repos/<owner>/<repo>/rulesets/<ID>/history" --jq '.[] | [.version_id, .updated_at] | @tsv'
      ```

   6. memastikan pemeriksaan berjalan lagi pada satu pull request, mengekspor pengaturan sebagai keadaan **sesudah**, dan memastikan keduanya sama, kecuali `updated_at` dan daftar kolaborator. Setelah itu `denyartech` diundang kembali dengan hak `write`, dan diperiksa tersendiri: undangannya sudah diterima, nomor akunnya sama dengan sebelumnya, tidak ada undangan tersisa, dan satu sesi cloud terbukti dapat push. Nasib pull request lamanya juga diperiksa;
   7. menyimpan catatan alasan, waktu Disabled, waktu Active, pull request, dan kedua ekspor, lalu meminta sesi utama menyalin catatannya ke `docs/keputusan/log-keputusan.md`.

   Prosedur ini dijalankan satu orang, karena baru ada satu akun manusia. Persetujuan dua orang berlaku setelah ada akun manusia kedua (CR-002 Bagian 4.7).

   Pull request yang masih terbuka diperiksa ulang setelahnya. **Kalau GitHub Actions terganggu, tunggu sampai pulih.** Kalau kuota Actions habis, naikkan anggarannya atau tunggu periode berikutnya; pasang peringatan pemakaian supaya hal itu diketahui lebih awal. Ruleset tidak dimatikan untuk kedua keadaan itu. Rilis plugin baru dicoba di repositori uji sebelum disalurkan, supaya keadaan ini jarang terjadi.
8. **`test-proyek.yml` rusak:** perbaiki lewat jalur pemeliharaan, karena pull request pemeliharaan tidak menjalankan test. Hanya kalau job itu sama sekali tidak dapat berjalan, pakai prosedur butir 7 untuk `kunci-main-test`. `kunci-main-pemeriksaan` tetap aktif.

### G6. Batas

1. Semua sesi cloud memakai satu akun GitHub, dan sesi dapat push ke branch mana pun selain yang dikunci ruleset. Nama branch menunjukkan peran yang dinyatakan, bukan bukti siapa pembuatnya. Agent yang dimanipulasi dapat memakai branch peran lain dan lolos; yang menahannya hanya review dan persetujuan `hidupgroup`.
2. Pada jalur pemeliharaan, isi perubahan hanya diperiksa `hidupgroup`. Commit akun agent hanya ditahan ruleset `kunci-pemeliharaan`: pemeriksaan tidak dapat mengenali commit yang dikirim sebelum pull request dibuat dan tidak tahu apakah ruleset itu aktif. Persetujuan akun agent tetap dihitung GitHub di jalur ini, dan yang menahannya hanya G5 butir 4 langkah 5.
3. `.mcp.json`, `.gitmodules`, dan `CLAUDE.local.md` tertutup di semua jalur, termasuk jalur pemeliharaan.
4. Pemindai rahasia mengenali pola kunci yang umum dan nama file tertentu. Kata sandi biasa tanpa pola tidak dikenali. Di GitHub, Gitleaks ikut memindai setiap pull request, dan pemeriksaan **gagal** kalau workflow di `main` tidak menjalankannya. Pemeriksaan di dalam sesi tidak memakai Gitleaks dan menulis "Gitleaks tidak dijalankan", jadi pull request dapat tetap ditolak di GitHub walaupun pemeriksaan di sesi lolos. Isi PDF dan dokumen Office tidak terbaca pemindai mana pun; pesan pemeriksaan menyebut nama filenya supaya diperiksa manusia. Arsip ditolak. `gradle-wrapper.jar` selalu ditolak, kecuali di `gradle/wrapper/` atau `android/gradle/wrapper/` dari akar repositori dan SHA-256-nya ada di `.claude/tools/gradle-wrapper-sha256.json`. Versi yang lebih baru menunggu daftar itu diperiksa Security & Privacy Engineer, diperbarui di `hidup-sdlc`, dan disalurkan.
5. `pemeriksaan-hidup` tidak menjalankan test aplikasi, karena test menjalankan kode dari pull request. Workflow test tersendiri menunggu uji 25 (G4 butir 10).
6. Log keputusan, catatan pelanggaran, dan laporan review dapat dipalsukan sesi yang dapat menulis ke branch integrasi. Penahannya langkah G3 butir 4.
7. Penggabung area kolaborasi tidak diperiksa di GitHub.
8. Belum ada jalur hotfix, rollback, dan staging, dan baru ada satu akun penyetuju. Batas lengkapnya di CR-002 Bagian 4.7.
