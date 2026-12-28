---
name: dokumentasi
description: Standar dokumentasi dan kendali teknis proyek Hidup Group - struktur folder docs/, metadata dan status dokumen, versi dokumen dan aplikasi, aturan git, change request, matriks keterlacakan per gerbang, rahasia, dependensi dan tenggat perbaikan kerentanan, data uji dan data pribadi nyata, perlindungan repositori, versi model, beserta template dokumen. Muat saat membuat, mengubah, memberi versi, atau mengarsipkan dokumen proyek, saat menyiapkan repositori baru, saat membuat change request, manifest rilis, atau pemberitahuan insiden.
---

# Dokumentasi, versi, dan kendali teknis

Bagian standar di bawah disalin harfiah dari Piagam Tim v3.0 Bagian 6. Rujukan "Bagian" merujuk ke Piagam.

## Template

Template ada di folder `templates/` di samping file ini. Salin template ke lokasi yang sesuai di `docs/` proyek, lalu isi. Jangan menghapus bagian template; tulis "Tidak berlaku" beserta alasannya apabila sebuah bagian memang tidak relevan.

| Template | Dipakai untuk | Lokasi di proyek |
| --- | --- | --- |
| `CLAUDE-proyek.md` | Ringkasan proyek, Pemilik, dan tabel rute agent | `CLAUDE.md` di akar repositori |
| `registry.md` | Daftar dokumen | `docs/00-registry.md` |
| `traceability.md` | Matriks keterlacakan | `docs/traceability.md` |
| `log-keputusan.md` | Log keputusan dan persetujuan Pemilik | `docs/keputusan/log-keputusan.md` |
| `prd.md` | PRD | `docs/02-produk/` |
| `adr.md` | Keputusan teknis | `docs/04-arsitektur/adr/ADR-NNN-judul.md` |
| `change-request.md` | Perubahan atas hasil kerja yang disetujui | `docs/perubahan/CR-NNN-judul.md` |
| `ringkasan-gerbang.md` | Pengajuan gerbang kepada Pemilik proyek (satu halaman) | `docs/review/G<n>-ringkasan.md` |
| `kriteria-gerbang.md` | Daftar periksa seluruh kriteria lulus gerbang | `docs/review/G<n>-kriteria.md` |
| `laporan-review.md` | Laporan setiap reviewer | `docs/review/` |
| `insight.md` | Masukan dari divisi lain | `hidup-ops`, lalu disalin ke `docs/perubahan/` |
| `manifest-rilis.md` | Manifest setiap rilis | `docs/09-rilis/<versi>-manifest.md` |
| `tindakan-penstabilan.md` | Daftar tindakan penstabilan yang disetujui di muka | `docs/08-operasional/tindakan-penstabilan.md` |
| `pemberitahuan-insiden.md` | Draf pemberitahuan kegagalan pelindungan data pribadi | `docs/insiden/` |
| `checklist-bahan-model-lain.md` | Bukti pembersihan bahan sebelum dikirim ke model AI lain | `docs/review/` |
| `hidup-akses.json` | Peta kepemilikan file per peran. Dipasang manusia lewat jalur pemeliharaan, dilengkapi saat `/hidup:start` | `.claude/hidup-akses.json` |
| `settings.json` | Pengaturan sesi. Di repositori proyek ditulis `salurkan-ke-proyek.mjs` tanpa bagian sandbox; bagian sandbox hanya untuk `hidup-sdlc` di Mac | `.claude/settings.json` |


### 6.1 Struktur dokumen proyek

```
CLAUDE.md                    ringkasan proyek, versi standar, Pemilik, dan aturan untuk agent
CHANGELOG.md                 catatan perubahan per versi
docs/
  00-registry.md             daftar seluruh dokumen beserta versi dan statusnya
  00-status.md               rencana kerja dan papan status proyek
  backlog.md                 backlog, termasuk utang teknis dan temuan yang ditunda
  traceability.md            matriks keterlacakan
  01-bisnis/                 analisis bisnis, glosarium, peta proses
  02-produk/                 PRD, user story, roadmap
  03-desain/
    arah-desain.md           arah desain (UI Designer)
    ux/                      journey, sitemap, user flow, wireframe, prototipe (UX Researcher & Designer)
    ui/                      design system, rancangan tampilan, pedoman teks antarmuka (UI Designer)
  04-arsitektur/             arsitektur, analisis stack, kontrak API (Solution Architect)
    adr/                     ADR-001, ADR-002, dan seterusnya
    data/                    data model dan kamus data (Data Engineer)
  05-keamanan/               threat model, klasifikasi data, matriks izin, inventaris aliran data, DPIA
  06-engineering/            standar kode dan panduan pengembangan
  07-qa/                     rencana dan laporan pengujian, skrip UAT, validasi pakar domain
    tangkapan-layar/         bukti pemeriksaan visual (dibuat QA Engineer)
  08-operasional/            infrastruktur, runbook, daftar tindakan penstabilan
  09-rilis/                  release notes dan manifest rilis per versi
  insiden/                   laporan insiden dan postmortem
  keputusan/log-keputusan.md log keputusan proyek, termasuk setiap persetujuan Pemilik
  risiko/                    daftar risiko, termasuk pembatalan veto
  perubahan/                 change request (CR-001, CR-002, dan seterusnya)
  review/                    notulen ronde debat, laporan review, Ringkasan Gerbang
    proses/                  data evaluasi proses, catatan koreksi Pemilik, pelanggaran-akses.md
  arsip/                     dokumen berstatus usang
.claude/hidup-akses.json     peta kepemilikan file per peran (Bagian 1.10 butir 3)
.claude/settings.json        pengaturan proyek dan hook, disalin dari rilis plugin
.github/                     workflow pemeriksaan dan CODEOWNERS, disalin dari rilis plugin
```

**Nama file di `docs/review/`:** laporan reviewer memakai `<tanggal>-<objek>-<peran>.md`; reviewer mengembalikan laporannya sebagai teks, lalu sesi utama menyimpannya tanpa mengubah isi dan menambahkan SHA-256 isinya sebagai baris terakhir; notulen memakai `<tanggal>-<objek>-notulen.md`; Ringkasan Gerbang dan daftar kriterianya memakai `G<n>-ringkasan.md` dan `G<n>-kriteria.md`. Notulen dan dokumen gerbang ditulis Delivery PM atau Technical Writer & Documentation Manager. Laporan yang sudah tersimpan tidak diubah lagi; tanggapan ronde 2 dicatat di notulen.

### 6.2 Metadata, status, dan versi dokumen

Setiap dokumen diawali metadata berikut: judul, ID dokumen, versi, status, agent penyusun, penyetuju, tanggal pembaruan terakhir, dan daftar dokumen terkait.

Status dokumen berjalan dalam urutan **Draf**, **Direview**, **Disetujui**, dan **Usang**.

| Versi | Kapan dipakai |
| --- | --- |
| v0.x | Dokumen masih berstatus draf |
| v1.0 | Dokumen pertama kali disetujui |
| v1.1, v1.2, dan seterusnya | Perubahan setelah disetujui yang tidak mengubah keputusan |
| v2.0, v3.0, dan seterusnya | Perubahan yang mengubah keputusan; wajib melalui change request |

Dokumen usang tidak dihapus. Technical Writer & Documentation Manager memindahkannya ke folder `arsip/` dengan status Usang beserta rujukan ke dokumen penggantinya.

### 6.3 Versi aplikasi

1. Aplikasi memakai *Semantic Versioning* dengan format MAYOR.MINOR.PATCH.
2. Versi 0.x dipakai sebelum rilis produksi pertama, dan versi 1.0.0 menandai rilis produksi pertama.
3. Setiap rilis diberi tag di git dan memiliki manifest rilis.
4. `CHANGELOG.md` mengelompokkan perubahan ke dalam kategori Ditambahkan, Diubah, Diperbaiki, Dihapus, dan Keamanan.

### 6.4 Aturan git

1. Branch `main` selalu lulus semua pemeriksaan dan siap di-deploy ke staging. Produksi hanya di-deploy dari tag `v<angka>.<angka>.<angka>` setelah Gerbang 5.
2. Pekerjaan proyek berjalan di **branch integrasi** `kerja/<proyek>/integrasi`. Setiap agent pembuat bekerja di sesi cloud tersendiri dan mengirim hasilnya ke `kerja/<proyek>/<peran>`; sesi utama menggabungkannya ke branch integrasi dengan merge commit. Branch pekerjaan manusia, misalnya `feat/US-012-project-search` atau `fix/BUG-007-step-position`, dan branch hotfix belum diterima pemeriksaan; jalurnya dirancang sebelum rilis produksi pertama (CR-002 Bagian 4.7). `.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, dan peta akses hanya berubah lewat branch `pemeliharaan/<nama>` yang dibuat akun `hidupgroup`.
3. Pesan commit ditulis dalam bahasa Inggris dengan format *Conventional Commits* dan mencantumkan ID user story atau bug.
4. Perubahan masuk ke `main` hanya melalui pull request yang di-merge manusia, memakai merge commit (bukan squash atau rebase): dari branch integrasi saat gerbang ditutup, dari branch integrasi setelah gerbang internal sebuah user story ditutup (Bagian 5.7) dengan persetujuan Pemilik proyek, atau dari branch `pemeliharaan/<nama>` untuk file yang dilindungi. Pull request dari branch integrasi dibuat akun agent dan disetujui `hidupgroup`. Branch wajib memuat `main` terbaru; yang tertinggal diperbarui dengan merge commit. Tidak ada push langsung ke `main`. Peta akses dan pengaturan proyek masuk ke `main` sebelum agent pertama bekerja. Selama perlindungan branch belum aktif (Bagian 1.10), aturan ini dijaga oleh instruksi agent dan pemeriksaan manusia sebelum merge.

### 6.5 Change request

Change request wajib dibuat untuk perubahan pada hasil kerja yang sudah disetujui di gerbang, termasuk perubahan yang berasal dari Insight divisi lain.

**Isi change request:** ID, sumber permintaan (Pemilik, Insight, atau temuan tim), deskripsi perubahan, alasan, analisis dampak (terhadap dokumen, kode, data, keamanan, biaya, dan jadwal), jenis perubahan beserta pemicu Major yang tersentuh, rekomendasi tim, dan keputusan.

**Alur change request:**

1. Product Manager menerima dan mencatat permintaan.
2. Business Analyst dan Solution Architect menganalisis dampaknya.
3. Solution Architect menetapkan jenis perubahan, dan Delivery PM menjalankan review sesuai Bagian 4.2.
4. Persetujuan diberikan oleh Delivery PM untuk Patch, dan oleh Pemilik proyek untuk Minor dan Major.
5. Setelah perubahan selesai dikerjakan, semua dokumen terkait dinaikkan versinya dan matriks keterlacakan diperbarui.

### 6.6 Matriks keterlacakan

Matriks keterlacakan menghubungkan enam unsur dalam satu baris: kebutuhan bisnis, user story, layar atau komponen, endpoint API, test, dan versi rilis. Kolom yang wajib terisi bertambah di setiap gerbang:

| Gerbang | Kolom yang wajib terisi |
| --- | --- |
| Gerbang 1 | Kebutuhan bisnis |
| Gerbang 2 | Kebutuhan bisnis dan user story |
| Gerbang 3 | Ditambah layar atau komponen |
| Gerbang 4 | Ditambah endpoint API |
| Gerbang 5 | Semua kolom, termasuk test dan versi rilis |

Kolom yang memang tidak berlaku, misalnya endpoint API untuk user story yang murni tampilan, diisi "tidak berlaku" beserta alasannya. Technical Writer & Documentation Manager memeriksa matriks ini di setiap gerbang dan memastikan tidak ada baris yang terputus.

### 6.7 Rahasia dan kredensial

1. Kata sandi, token, kunci API, dan kredensial lain disimpan di pengelola rahasia yang ditetapkan di Gerbang 4.
2. Rahasia tidak boleh ditulis di kode, dokumen, pesan commit, notulen, log, maupun percakapan dengan agent.
3. Pemindaian rahasia berjalan otomatis di setiap pull request. Rahasia yang terlanjur masuk ke riwayat git dianggap bocor dan wajib diganti, bukan hanya dihapus dari kode.

### 6.8 Dependensi pihak ketiga

1. Setiap proyek memakai *lockfile* sehingga versi dependensi terkunci.
2. Pemindaian kerentanan dependensi berjalan otomatis di setiap pull request dan setiap minggu.
3. Dependensi baru diperiksa lisensinya. Dependensi berlisensi *copyleft* kuat (misalnya AGPL) atau berlisensi nonkomersial tidak boleh dipakai tanpa persetujuan Pemilik proyek.
4. Dependensi yang tidak lagi dirawat oleh pembuatnya dicatat di daftar risiko beserta rencana penggantinya.
5. Tingkat keparahan kerentanan memakai skor CVSS (*Common Vulnerability Scoring System*) dari sumber resmi, yang dapat dinaikkan Security & Privacy Engineer berdasarkan dampak bisnis. Kerentanan pada aplikasi yang sudah berjalan diperbaiki dalam tenggat berikut:

| Tingkat | Tenggat perbaikan |
| --- | --- |
| Kritis | Jalur rilis darurat, dimulai paling lambat satu hari kerja setelah diketahui |
| Tinggi | Jalur rilis darurat, paling lambat tujuh hari kalender |
| Sedang | Paling lambat 30 hari kalender. Selama belum diperbaiki, kerentanan ini menahan setiap rilis yang bukan rilis darurat (Bagian 5.6 butir 2) |
| Rendah | Paling lambat 90 hari kalender |

### 6.9 Data uji dan data pribadi nyata

1. Environment pengembangan dan staging hanya memakai data sintetis atau data yang sudah dianonimkan.
2. Data pribadi nyata dari sumber mana pun, termasuk produksi, dokumen klien, Insight, dan catatan UAT, tidak boleh disalin ke repositori, dokumen proyek, maupun percakapan dengan agent. Pengecualiannya adalah data kontak kerja yang diperlukan untuk menjalankan Piagam, yaitu nama, jabatan, dan alamat kontak kerja Pemilik, stakeholder, pakar, manusia siaga, dan penanggung jawab bukti Insight. Pengecualian ini tidak berlaku untuk repositori proyek, yang hanya menyebut peran orang tersebut. Nama Pemilik proyek, Pemilik pengganti, dan manusia siaga dicatat di `docs/pemilik-proyek.md` pada repositori `hidup-sdlc`. Catatan sumber Insight di repositori `hidup-ops` tetap boleh memuat nama penanggung jawab bukti sesuai Bagian 7.2.
3. Seed data disusun oleh Data Engineer dengan jumlah dan variasi yang mewakili kondisi nyata, termasuk nama panjang, karakter khusus, data kosong, dan data dalam jumlah besar.

### 6.10 Perlindungan repositori

1. Branch `main` dilindungi sehingga perubahan hanya dapat masuk melalui pull request yang lulus pemeriksaan otomatis dan disetujui akun manusia `hidupgroup`, untuk semua file. Tidak ada yang dikecualikan dari pemeriksaan itu, termasuk admin; admin hanya dapat menonaktifkan aturannya menurut prosedur yang dicatat di log keputusan. Tag rilis hanya dapat dibuat, diubah, dan dihapus admin repositori. Status kontrol ini tercatat di Bagian 1.10.
2. Repositori aplikasi bersifat privat, dan hak aksesnya ditinjau setiap triwulan.
3. Repositori memiliki salinan cadangan di luar penyedia utama.

### 6.11 Versi model dan konfigurasi tim

1. Setiap laporan review dan setiap manifest rilis mencatat model AI yang mengerjakan.
2. Agent memakai alias model terbaru, kecuali proyek Critical yang mengunci versi model sesuai Bagian 5.5 butir 17.
3. Setiap kali model yang dipakai berganti, `/hidup:setup` dijalankan ulang dan hasilnya dicatat.
4. Perubahan model untuk agent tertentu, misalnya menaikkan agent ke model yang lebih tinggi, diusulkan Process Improvement Lead berdasarkan perbandingan hasil kerja dan disetujui Pemilik Standar.

