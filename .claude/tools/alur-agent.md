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

1. Panggil reviewer dengan baris pertama `MODE: REVIEW`, tanpa `isolation`. Write, Edit, MultiEdit, NotebookEdit, dan Bash ditolak, termasuk untuk reviewer yang perannya sama dengan pembuat.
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

| Branch | Isi | Dikirim oleh |
| --- | --- | --- |
| `kerja/<proyek>/<peran>` | Hasil satu peran, misalnya `kerja/kasir/backend-engineer` | Sesi cloud peran itu |
| `kerja/<proyek>/integrasi` | Gabungan hasil semua peran, laporan review, dan log keputusan | Sesi utama |
| `main` | Hasil yang sudah disetujui | Manusia, lewat pull request |

Branch integrasi memakai akhiran `/integrasi`. Git tidak dapat menyimpan `kerja/<proyek>` dan `kerja/<proyek>/<peran>` bersamaan, sehingga GitHub menolak salah satunya.

### G1. Tugas pembuat

1. Mulai **satu sesi cloud untuk setiap tugas pembuat**, dengan satu repositori saja. Pada sesi dengan beberapa repositori, Claude Code tidak membaca hook dari `.claude/settings.json`.
2. Sesi itu sendiri yang bekerja sebagai peran tersebut. Jangan memanggil agent `MODE: KERJA` di dalamnya. Pakai prompt awal seperti ini:

   ```text
   Kamu bekerja sebagai <peran> untuk proyek <proyek>. Baca .claude/agents/<peran>.md dan muat semua skill wajibnya sebelum bekerja.
   Tugas: <tugas dan file yang harus dihasilkan>.
   Kerjakan di branch kerja/<proyek>/<peran> dan ubah hanya file milik peranmu.
   Ikuti Bagian G1 di .claude/tools/alur-agent.md.
   ```

3. Ambil peta terbaru dengan `git fetch origin main:main` (kalau sesi sedang berada di `main`, pakai `git pull --ff-only`), lalu siapkan branch:
   - branch peran belum ada: `git switch --no-track -c kerja/<proyek>/<peran> origin/kerja/<proyek>/integrasi`, atau dari `origin/main` kalau branch integrasi belum ada;
   - branch peran sudah ada: `git switch kerja/<proyek>/<peran>`, lalu `git merge --no-ff origin/kerja/<proyek>/integrasi`.
4. Commit hanya file milik peran. Jangan menulis baris `Hidup-*` di pesan commit. File milik peran lain dikembalikan sebagai usulan teks.
5. Periksa sebelum push ke `kerja/<proyek>/<peran>`:

   ```bash
   node ".claude/tools/periksa-pr.mjs" --branch kerja/<proyek>/<peran>
   ```

   Yang diperiksa adalah commit yang belum ada di `main` dan belum ada di branch integrasi. Push hanya kalau kode keluarnya 0.
6. Kalau ada commit yang ditolak, perbaiki commit itu sendiri sebelum push. Commit perbaikan di atasnya tidak cukup, karena setiap commit diperiksa. Rahasia yang sudah terkirim dianggap bocor dan harus diganti.

### G2. Sesi utama

1. Sesi utama juga berjalan di cloud, di branch `kerja/<proyek>/integrasi`. Jalankan `git fetch origin main:main` di awal sesi, karena hook membaca peta dari `main`. Kalau branch integrasi belum ada, buat dengan `git switch --no-track -c kerja/<proyek>/integrasi origin/main`, lalu push sebelum sesi pembuat dimulai.
2. Gabungkan setiap branch peran secara terpisah, tanpa mengubah pesan bawaannya:

   ```bash
   git fetch origin
   ```

   ```bash
   git merge --no-ff origin/kerja/<proyek>/<peran>
   ```

   Pemeriksaan di GitHub membaca peran dari pesan itu dan mencocokkannya dengan branch peran di GitHub. Karena itu fast-forward, squash, dan rebase ditolak, dan branch peran tidak dihapus sebelum pull request selesai.
3. Kalau ada konflik, batalkan dengan `git merge --abort`. Minta sesi peran pemilik file menggabungkan branch integrasi ke branch-nya dan menyelesaikan konfliknya di sana.
4. Jangan memakai `periksa-gabung.mjs --merge`. Perintah itu untuk alur Mac dan menulis baris `Hidup-*`, yang ditolak pemeriksaan di GitHub.
5. Sesi utama hanya meng-commit laporan review di `docs/review/`, `docs/keputusan/log-keputusan.md`, dan catatan pelanggaran. File lain dikerjakan sesi peran pemiliknya.
6. Reviewer dipanggil di sesi utama menurut Bagian B. Untuk area kolaborasi, minta peran penggabung memeriksanya dalam mode review.
7. Sebelum gerbang, jalankan pemeriksaan Bagian C dengan `<data>` = `$HOME/.claude/hidup-data`. Catatan bukti skill hanya ada di VM sesi itu, sehingga review dan pemeriksaan gerbang dijalankan di sesi utama yang sama.

### G3. Pull request dan merge

1. Setelah Pemilik proyek menyetujui push-nya, buat pull request dari `kerja/<proyek>/integrasi` ke `main`.
2. Workflow `pemeriksaan-hidup` memeriksa setiap commit memakai skrip dan peta di `main`.
3. Manusia memeriksa pull request, menyetujuinya dengan akun `hidupgroup`, lalu me-merge dengan merge commit. Sesi Claude tidak menyetujui dan tidak me-merge.

### G4. Pengaturan GitHub yang dibutuhkan

Diatur manusia dengan akun `hidupgroup`. Tanpa pengaturan ini, hasil pemeriksaan dapat dilewati atau dipalsukan.

1. **Actions → Policies:** izinkan event `pull_request_target` hanya untuk `.github/workflows/pemeriksaan-hidup.yml`, dan jangan mengizinkan event lain. Repositori publik memblokir event ini secara bawaan. Membatasi event juga mencegah agent menjalankan workflow buatannya sendiri dari branch kerja.
2. **Ruleset `main`, status check:** wajibkan `pemeriksaan-hidup` dengan sumber **GitHub Actions**. Tanpa sumber, akun mana pun yang punya hak tulis dapat membuat status dengan nama yang sama.
3. **Ruleset `main`, review:** wajibkan satu persetujuan, review dari code owner, dan pembatalan persetujuan lama saat ada commit baru.
4. **Ruleset `main`, bypass list:** isi hanya dengan peran **Repository admin**, lalu ubah "Always allow" menjadi **For pull requests only**. Push langsung ke `main` tetap ditolak. Akun agent hanya punya hak tulis, sehingga tidak mendapat pengecualian. Jangan menambahkan peran, tim, atau aplikasi lain.
5. **Ruleset kedua, `kunci-pemeliharaan` (K8):** hanya admin repositori yang boleh membuat, mengubah, dan menghapus branch pemeliharaan, sehingga akun agent tidak dapat menaruh commit di sana.

   | Bagian | Isi |
   | --- | --- |
   | Status | Active |
   | Target | `refs/heads/pemeliharaan/**` (di halaman GitHub: `pemeliharaan/**`) |
   | Aturan | `creation` (Restrict creations), `update` (Restrict updates), `deletion` (Restrict deletions), `non_fast_forward` (Block force pushes) |
   | Bypass | hanya `RepositoryRole` admin (Repository admin), `bypass_mode` `always` (Always allow) |

   Bypass di sini harus `always`, bukan mode khusus pull request seperti pada `main`, karena `hidupgroup` perlu push langsung ke branch pemeliharaan. Aktifkan sebelum branch `pemeliharaan/` pertama dibuat. Kalau branch seperti itu sudah ada sebelum ruleset aktif, hapus dan buat ulang dari `main`.
6. Status check baru diwajibkan setelah workflow-nya ada di `main`.

### G5. Memasang dan memperbarui salinan plugin

1. Dari checkout `hidup-sdlc` di Mac, salin rilis yang disebut ke checkout repositori proyek:

   ```bash
   node tools/salurkan-ke-proyek.mjs --proyek <folder proyek> --versi <x.y.z>
   ```

   Skrip ini membaca tag `v<x.y.z>`, hanya menulis file, dan tidak meng-commit. File proyek yang bukan salinan plugin tidak ditimpa tanpa `--timpa`.

   Nama orang tidak boleh ada di repositori proyek. Skrip mengganti nama di `tools/nama-orang.json` milik `hidup-sdlc` dengan perannya, dan berhenti tanpa menulis apa pun kalau masih ada bagian nama yang tersisa, misalnya nama depan saja. `--periksa` memakai penggantian yang sama. File proyek yang bukan salinan plugin tidak diperiksa.
2. Pastikan `.claude/hidup-akses.json` sudah terisi, termasuk `"pemilik"`: akun GitHub manusia pemilik repositori, yaitu `hidupgroup`. Pemeriksaan membaca nama ini dari `main`, bukan dari isi pull request.
3. **Pemasangan pertama** masuk ke `main` lewat pull request yang dibuat dan di-merge `hidupgroup`, sebelum status check diwajibkan (G4 butir 6).
4. **Setiap perubahan sesudahnya** memakai jalur pemeliharaan. Ini berlaku untuk `.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, dan peta akses:
   1. Pastikan ruleset `kunci-pemeliharaan` aktif (G4 butir 5). Buat branch `pemeliharaan/<nama>` dari `main` terbaru, misalnya `pemeliharaan/plugin-0.3.0`. Branch ini hanya boleh berisi file tersebut; perubahan lain lewat branch kerja biasa.
   2. Commit, lalu periksa sebelum push:

      ```bash
      node ".claude/tools/periksa-pr.mjs" --branch pemeliharaan/<nama>
      ```

   3. Manusia push dan membuat pull request dengan akun `hidupgroup`. GitHub menolak push akun lain ke branch ini, dan pemeriksaan menolak pull request dari akun lain, apa pun nama branch-nya.
   4. Cocokkan isi branch dengan rilisnya memakai perintah butir 1 ditambah `--periksa`. Kode keluar 0 berarti sama. Peta akses, `CLAUDE.md`, dan `AGENTS.md` tidak termasuk perbandingan ini, jadi baca perubahannya sendiri.
   5. Pastikan `pemeriksaan-hidup` lulus pada commit terakhir, lalu merge dengan merge commit memakai pengecualian admin (G4 butir 4). Pengecualian dibutuhkan karena GitHub tidak menerima persetujuan dari pembuat pull request itu sendiri.
5. **Pengecualian admin juga melewati status check yang gagal.** GitHub tidak menahan merge saat pemeriksaan merah, sehingga butir 4.5 harus dilihat sendiri. Jangan memakai pengecualian untuk pull request dari `kerja/`.
6. Setelah pull request pemeliharaan dibuat, jangan push lagi, mengubah judul atau uraiannya, menekan "Update branch", atau membukanya kembali. Pemeriksaan menolak semua event itu, juga dari `hidupgroup`, karena data GitHub tidak menyebut siapa yang mengirim setiap commit. Kalau ada yang harus diubah, buat pull request baru. Kalau ada event dari akun selain `hidupgroup`, periksa dulu apakah `kunci-pemeliharaan` masih aktif, lalu buat ulang branch-nya dari `main`.
7. **Peta di `main` rusak atau belum menyebut `"pemilik"`:** pemeriksaan menolak semua pull request, termasuk perbaikannya. Hanya untuk keadaan ini, `hidupgroup` membaca seluruh isi pull request perbaikan, memeriksa petanya dengan `periksa-gabung.mjs --check-map --file`, lalu me-merge dengan pengecualian admin walaupun pemeriksaan merah.

### G6. Batas

1. Semua sesi cloud memakai satu akun GitHub, dan sesi dapat push ke branch mana pun selain yang dikunci ruleset. Nama branch menunjukkan peran yang dinyatakan, bukan bukti siapa pembuatnya.
2. Pada jalur pemeliharaan, `hidupgroup` menjadi satu-satunya penahan. Commit akun agent hanya ditahan ruleset `kunci-pemeliharaan`: pemeriksaan tidak dapat mengenali commit yang dikirim sebelum pull request dibuat dan tidak tahu apakah ruleset itu aktif.
3. `.mcp.json`, `.gitmodules`, dan `CLAUDE.local.md` tertutup di semua jalur, termasuk jalur pemeliharaan.
4. Pemindai rahasia mengenali pola kunci yang umum dan nama file tertentu. Kata sandi biasa tanpa pola tidak dikenali.
5. Test aplikasi tidak dijalankan workflow ini, karena menjalankan kode dari pull request. Test per stack memakai workflow tersendiri yang ditetapkan di Gerbang 4, dan daftar event pada G4 butir 1 disesuaikan saat itu.
