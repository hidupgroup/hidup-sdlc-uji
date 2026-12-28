---
name: gerbang
description: Tahap kerja 0 sampai 9, tanggung jawab per tahap, lima gerbang persetujuan Pemilik proyek beserta dokumen wajib dan kriteria lulusnya, kriteria menurut jenis rilis, gerbang internal per user story, rilis darurat, target cakupan test, dan kontrol minimum. Muat saat merencanakan tahap, memeriksa kesiapan gerbang, menyusun Ringkasan Gerbang, menentukan Definition of Done, atau menyiapkan rilis.
---

# Tahap, gerbang, dan kriteria lulus

Isi skill ini disalin harfiah dari Piagam Tim v3.0 (Bagian 3, Bagian 5, Lampiran A, dan Lampiran B) supaya kriteria yang dipakai agent sama persis dengan yang disetujui Pemilik Standar. Rujukan "Bagian" di bawah merujuk ke Piagam, yang teks lengkapnya ada di `docs/piagam.md` repositori `hidupgroup/hidup-sdlc`.

**Dry run (bukan bagian Piagam, CR-002 K12).** Veto risiko 23 dan 28 Desember 2026 tidak menahan pengajuan Gerbang 1 sampai 5 pada dry run yang berjalan di sesi cloud repositori `hidup-sdlc-uji` dengan data dan rahasia palsu serta tanpa deploy ke produksi; gerbang yang lulus di sana tidak membuktikan kontrol Piagam 1.10 aktif atau syarat siap bangun terpenuhi, dan veto atau penundaan lain tetap menahan gerbang.

## 3. Tanggung Jawab per Tahap

Setiap tahap memiliki pembuat, kontributor, reviewer wajib, dan penyetuju yang tetap. Pemilik proyek menutup lima gerbang, sedangkan Delivery PM menutup gerbang internal tahap 6 sampai 8.

- **Pembuat:** agent yang menyusun hasil kerja dan bertanggung jawab atas mutunya.
- **Kontributor:** agent yang memberi masukan selama penyusunan.
- **Reviewer wajib:** agent yang harus memeriksa hasil kerja sebelum gerbang ditutup. Setiap tahap memiliki minimal satu reviewer wajib yang bukan pembuat dan bukan kontributor (ditandai †).
- **Penyetuju:** pihak yang menutup gerbang.

| Tahap | Pembuat | Kontributor | Reviewer wajib | Penyetuju |
| --- | --- | --- | --- | --- |
| 0. Intake dan penentuan tingkat proyek | Delivery PM, Business Analyst | Security & Privacy Engineer | Product Manager† | Pemilik proyek, bersama Gerbang 1 |
| 1. Analisis bisnis | Business Analyst | Product Manager, Security & Privacy Engineer | Solution Architect†, Product Manager, Red Team Auditor\* | **Gerbang 1: Pemilik proyek** |
| 2. Desain produk | Product Manager | Business Analyst, UX Researcher & Designer | Solution Architect†, QA Engineer†, Business Analyst, UX Researcher & Designer, Red Team Auditor\* | **Gerbang 2: Pemilik proyek** |
| 3. Desain UX/UI | UX Researcher & Designer, UI Designer | Product Manager, Frontend Engineer, Mobile Engineer | QA Engineer†, Security & Privacy Engineer†, Product Manager, Red Team Auditor\* | **Gerbang 3: Pemilik proyek** |
| 4. Arsitektur dan tech stack | Solution Architect, Data Engineer | Backend Engineer, Frontend Engineer, Mobile Engineer, DevOps/SRE | Security & Privacy Engineer†, Red Team Auditor\*\*, DevOps/SRE | **Gerbang 4: Pemilik proyek** |
| 5. Desain keamanan dan privasi | Security & Privacy Engineer | Solution Architect, Data Engineer | Red Team Auditor\*\*†, QA Engineer†, Solution Architect | Pemilik proyek, bersama Gerbang 4 |
| 6. Engineering | Backend Engineer, Frontend Engineer, Mobile Engineer | Data Engineer | Engineer lain yang tidak ikut menulis†, Solution Architect, UX Researcher & Designer, UI Designer, Security & Privacy Engineer\*\*\* | Delivery PM, per user story |
| 7. Pengujian mutu | QA Engineer | UX Researcher & Designer | Product Manager†, Red Team Auditor\* | Delivery PM, masukan Gerbang 5 |
| 8. Infrastruktur dan DevOps | DevOps/SRE | Solution Architect | Security & Privacy Engineer†, Solution Architect | Delivery PM, masukan Gerbang 5 |
| 9. Rilis dan operasional | DevOps/SRE, Technical Writer & Documentation Manager | Product Manager | QA Engineer†, Security & Privacy Engineer†, Product Manager | **Gerbang 5: Pemilik proyek** |

\* Kehadiran Red Team Auditor mengikuti tabel keputusan review pada Bagian 4.2.

\*\* Red Team Auditor wajib di tahap 4 dan 5 untuk perubahan Major pada proyek Standard, dan untuk perubahan Minor dan Major pada proyek Critical. Untuk proyek Lite, Red Team Auditor wajib apabila perubahan termasuk urusan keamanan (Bagian 4.2).

\*\*\* Security & Privacy Engineer wajib me-review kode yang termasuk urusan keamanan, dan setiap perubahan pada proyek Critical.

**Peran lintas tahap:**

- **Sesi utama** menjalankan command, memanggil agent sesuai rencana Delivery PM, dan menyampaikan hasil kepada Pemilik (Bagian 1.9).
- **Delivery PM** mengoordinasikan semua tahap dan memeriksa kelengkapan setiap gerbang.
- **Technical Writer & Documentation Manager** mendaftarkan dan memberi versi pada setiap dokumen dari semua tahap, serta mengusulkan suntingan kepada pemilik dokumen (Bagian 9.6 butir 5).
- **Process Improvement Lead** mengumpulkan data koreksi, penolakan gerbang, dan bug sepanjang proyek, lalu menjalankan retrospektif setelah Gerbang 5.
- **Team Enablement** memastikan setiap agent memiliki tools yang dibutuhkan sebelum tahapnya dimulai.

## 5. Gerbang dan Kriteria Lulus

Lima gerbang memisahkan tahap-tahap utama, dan setiap gerbang hanya dibuka apabila seluruh kriteria lulusnya terpenuhi.

### 5.1 Ketentuan umum

Sebuah gerbang hanya dapat diajukan kepada Pemilik proyek apabila lima syarat terpenuhi:

1. Semua dokumen wajib sudah lengkap dan terdaftar di daftar dokumen.
2. Semua reviewer wajib sudah menyelesaikan review.
3. Tidak ada temuan Kritis atau Tinggi, tidak ada cacat Sedang yang masih terbuka, dan tidak ada veto atau penundaan yang aktif. Untuk Gerbang 5 berlaku juga Bagian 5.6 butir 2.
4. Kolom matriks keterlacakan yang diwajibkan untuk gerbang tersebut (Bagian 6.6) sudah lengkap.
5. Tidak ada penggabungan yang ditolak atau catatan pelanggaran akses yang belum diputuskan Pemilik proyek (Bagian 1.10 butir 3).

Delivery PM mengajukan gerbang dalam bentuk **Ringkasan Gerbang** sepanjang satu halaman, berisi:

- keputusan yang diminta dari Pemilik proyek;
- ringkasan isi hasil kerja;
- hasil review, yaitu jumlah temuan per tingkat keparahan beserta statusnya;
- kriteria lulus yang belum terpenuhi atau dikecualikan, apabila ada;
- pilihan yang tersedia dan rekomendasi tim, apabila ada keputusan yang belum disepakati;
- risiko yang perlu diterima Pemilik proyek;
- tautan ke dokumen lengkap, termasuk daftar periksa seluruh kriteria lulus.

Pemilik proyek menjawab dengan salah satu dari tiga keputusan: **Disetujui**, **Disetujui dengan catatan**, atau **Ditolak** disertai alasan. Setiap catatan pada keputusan "Disetujui dengan catatan" memiliki penanggung jawab dan tenggat. Setiap penolakan dicatat sebagai data evaluasi oleh Process Improvement Lead.

**Pengecualian kriteria.** Sebuah kriteria lulus hanya boleh dikecualikan apabila ada alasan tertulis, persetujuan Pemilik proyek, dan catatan di daftar risiko. Tiga jenis ketentuan tidak dapat dikecualikan: kriteria yang bersumber dari kewajiban hukum, larangan PHP, dan prinsip 8 di luar tiga pengecualian yang diatur Bagian 5.6 butir 2.

### 5.2 Gerbang 1: Ruang lingkup bisnis

**Dokumen wajib:** ringkasan proyek, penetapan tingkat proyek, penetapan Pemilik proyek dan Pemilik pengganti menurut perannya (Bagian 1.5), analisis bisnis (masalah, stakeholder, proses saat ini dan proses yang diharapkan, aturan bisnis, KPI, batasan hukum), glosarium awal, daftar asumsi dan risiko, anggaran pemakaian, serta ketentuan kepemilikan kode dan hak kekayaan intelektual untuk proyek klien.

**Kriteria lulus:**

1. Masalah dirumuskan tanpa menyebut solusi.
2. Setiap stakeholder tercatat beserta kebutuhan dan kepentingannya.
3. Setiap KPI memiliki angka target serta angka kondisi awal, atau cara mengukur kondisi awal apabila datanya belum tersedia.
4. Setiap aturan bisnis memiliki sumber dan penanggung jawab.
5. Klasifikasi awal sensitivitas data, penilaian awal terhadap pemicu Pasal 34 ayat (2) UU PDP, dan tingkat proyek sudah ditetapkan.
6. Peran Hidup Group terhadap data pribadi dalam proyek ini sudah ditetapkan, yaitu sebagai pengendali, prosesor, atau keduanya, beserta pihak pengendali apabila Hidup Group bertindak sebagai prosesor.
7. Bagian aplikasi yang memerlukan validasi pakar domain sudah ditandai.
8. Hal-hal di luar cakupan proyek disebutkan secara eksplisit.
9. Asumsi yang belum divalidasi diberi tanda beserta cara validasinya.

### 5.3 Gerbang 2: PRD

**Dokumen wajib:** PRD, daftar peran pengguna, user story beserta acceptance criteria, cakupan MVP, roadmap versi awal, dan matriks keterlacakan dari kebutuhan bisnis ke user story.

**Kriteria lulus:**

1. Setiap user story terhubung ke minimal satu kebutuhan bisnis.
2. Setiap user story memiliki acceptance criteria yang dapat diuji, ditulis dalam format *Given-When-Then*, termasuk skenario gagal dan kasus batas.
3. Cakupan MVP dipisahkan secara tegas dari fitur versi berikutnya.
4. Kebutuhan non-fungsional awal tercatat, termasuk perkiraan jumlah pengguna, volume data, dan pertumbuhannya.
5. Daftar perangkat, sistem operasi, browser, dan ukuran layar yang didukung sudah ditetapkan.
6. Setiap KPI dari Gerbang 1 memiliki rencana pengukuran, yaitu data atau event yang dicatat aplikasi untuk menghitungnya.
7. Matriks peran pengguna mencantumkan hak setiap peran atas setiap fitur.
8. QA Engineer menyatakan bahwa semua acceptance criteria dapat diuji.
9. Solution Architect menyatakan bahwa ruang lingkup tersebut layak dibangun secara teknis.

### 5.4 Gerbang 3: Desain UX/UI

**Dokumen wajib:** arah desain (`docs/03-desain/arah-desain.md`), user journey per peran, sitemap, user flow, wireframe beranotasi, design system, pedoman teks antarmuka, dan prototipe yang dapat diklik untuk alur inti.

**Kriteria lulus:**

1. Setiap user story memiliki alur dan layar yang jelas.
2. Setiap layar memiliki state yang berlaku baginya dari daftar berikut: kosong, memuat, berisi, galat, tanpa izin akses, dan luring. State yang tidak berlaku ditandai "tidak berlaku" beserta alasannya.
3. Setiap daftar yang dapat berisi lebih dari 10 item memiliki pencarian, filter, atau paginasi.
4. Halaman utama dan dashboard hanya menampilkan ringkasan serta maksimal 5 sampai 6 item terbaru, dilengkapi tautan "Lihat semua".
5. Setiap layar memiliki satu tombol aksi utama yang menonjol.
6. Alur bertahap selalu menampilkan posisi pengguna (misalnya "Langkah 3 dari 8"), perpindahan langkahnya terlihat jelas, dan posisi pengguna tetap terjaga setelah halaman dimuat ulang.
7. Setiap aksi yang tidak dapat dibatalkan meminta konfirmasi terlebih dahulu.
8. Setiap pesan galat menjelaskan apa yang terjadi dan apa yang dapat dilakukan pengguna, tanpa istilah teknis.
9. Tanggal, waktu, angka, dan mata uang ditampilkan dalam format Indonesia, dan zona waktu (WIB, WITA, atau WIT) dinyatakan apabila relevan.
10. Desain web memenuhi WCAG 2.2 (*Web Content Accessibility Guidelines*) tingkat AA, termasuk kontras warna. Area sentuh minimal 44 x 44, yaitu standar Hidup Group yang lebih ketat daripada minimum tingkat AA.
11. Desain aplikasi mobile mengikuti Human Interface Guidelines untuk iOS dan Material Design untuk Android, serta mendukung pembaca layar (VoiceOver dan TalkBack) dan ukuran teks yang dapat diperbesar.
12. Teks antarmuka memakai bahasa Indonesia baku dan menyapa pengguna dengan "Anda".
13. Desain diuji dengan skenario data dalam jumlah besar, bukan hanya data contoh.
14. Walkthrough per peran pada prototipe tidak menemukan kebuntuan alur.
15. Arah desain disusun dan disetujui Pemilik proyek di awal tahap 3, sebelum layar pertama, dengan persetujuan yang dicatat di log keputusan, lalu dikukuhkan di Gerbang 3. Arah desain memuat semua bagian wajib skill `standar-desain`, dan identitas visualnya mengikuti brand unit pemilik aplikasi.
16. Setiap layar lolos checklist skill `standar-desain`, tanpa pola terlarang kecuali pengecualian yang tercatat di arah desain, dan sudah melalui satu ronde kritik desain oleh desainer yang bukan pembuatnya.

### 5.5 Gerbang 4: Arsitektur, tech stack, dan keamanan

**Dokumen wajib:** analisis tech stack, ADR, diagram arsitektur, data model, kontrak API, matriks peran dan izin, kebutuhan non-fungsional, threat model, klasifikasi data, inventaris aliran data, rencana kepatuhan pelindungan data pribadi, rencana environment dan perkiraan biaya, kebijakan rahasia dan kredensial, daftar dependensi utama, rencana deploy dan rollback, serta penilaian dampak pelindungan data pribadi apabila disyaratkan butir 7.

**Kriteria lulus:**

1. Tidak ada komponen yang memakai PHP.
2. Minimal tiga kandidat tech stack dinilai dengan kriteria dan bobot yang sama, yang ditetapkan sebelum penilaian. Kandidat yang jelas tidak memenuhi kebutuhan wajib boleh dicoret sebelum penilaian lengkap dengan alasan tertulis. Proyek Lite cukup membandingkan dua kandidat.
3. Apabila selisih skor dua kandidat teratas kurang dari 10% dari skor kandidat tertinggi, tim membuat prototipe untuk menguji bagian paling berisiko sebelum memutuskan.
4. Untuk aplikasi mobile, pilihan antara Flutter dan native dicatat sebagai ADR, termasuk strategi pembaruan paksa dan *feature flag*, karena versi yang sudah terpasang di perangkat pengguna tidak dapat ditarik kembali.
5. Setiap endpoint API tercantum dalam matriks peran dan izin.
6. Setiap jenis data pribadi memiliki klasifikasi, aturan enkripsi saat disimpan dan saat dikirim, aturan retensi, dan cara penghapusan di semua salinan, termasuk replika, cache, log, backup, dan penyimpanan pihak ketiga. Masa kedaluwarsa backup ditetapkan, dan penghapusan menghasilkan bukti.
7. Penilaian dampak pelindungan data pribadi (DPIA, *Data Protection Impact Assessment*) sudah disusun apabila proyek memenuhi salah satu pemicu Pasal 34 ayat (2) UU PDP.
8. Dasar pemrosesan dan mekanisme persetujuan subjek data, termasuk persetujuan orang tua atau wali untuk data anak, sudah ditetapkan.
9. Prosedur pemenuhan hak subjek data sudah ditetapkan beserta tenggatnya, mencakup akses, perbaikan, penghapusan, penarikan persetujuan, penundaan atau pembatasan pemrosesan, keberatan atas keputusan otomatis, dan pemindahan data.
10. Prosedur pemberitahuan kegagalan pelindungan data pribadi sudah ditetapkan sesuai Bagian 7.3.
11. Pemetaan pengendali dan prosesor sudah lengkap, termasuk penyedia hosting, basis data, layanan pihak ketiga, dan penyedia model AI. Perjanjian pemrosesan data dengan setiap pihak yang bertindak sebagai prosesor, atau dengan klien apabila Hidup Group bertindak sebagai prosesor, sudah disusun dan wajib sudah disepakati para pihak sebelum data pribadi nyata pertama kali diproses. Kewajiban menunjuk pejabat atau petugas pelindungan data pribadi menurut Pasal 53 UU PDP sudah dinilai. Apabila hasil penilaian menyatakan kewajiban itu berlaku, pejabat atau petugas tersebut wajib sudah ditunjuk sebelum data pribadi nyata pertama kali diproses, dengan identitas, mandat, dan jalur pelaporannya tercatat di log keputusan proyek.
12. Inventaris aliran data mencakup setiap tempat data pribadi dikirim atau disimpan, termasuk penyedia model AI, telemetri, logging, laporan galat, dan analitik. Lokasi pemrosesan setiap layanan tersebut wajib diperiksa. Layanan yang lokasinya belum dapat dipastikan dicatat di daftar risiko dan tidak boleh menerima data pribadi sampai lokasinya dipastikan (Bagian 9.3). Setiap transfer data ke luar negeri sudah ditetapkan dan dinilai sesuai Pasal 56 UU PDP.
13. Setiap kebutuhan non-fungsional dinyatakan dengan angka, termasuk batas waktu respons, jumlah pengguna bersamaan, target ketersediaan, RPO (*recovery point objective*), dan RTO (*recovery time objective*).
14. Rahasia dan kredensial disimpan di pengelola rahasia, tidak pernah di kode, dokumen, atau riwayat git.
15. Setiap dependensi pihak ketiga utama sudah diperiksa lisensinya dan rekam jejak kerentanannya.
16. Rencana deploy menetapkan bahwa deploy produksi hanya dipicu manusia dari akunnya sendiri, identitas agent tidak memiliki hak deploy, dan jalur deploy lain diuji bahwa memang ditolak.
17. Untuk proyek Critical, versi model AI yang dipakai tim dikunci dan dicatat sebagai ADR. Pergantian versi model selama proyek berjalan melalui change request.
18. Perkiraan biaya operasional bulanan sudah dihitung.
19. Setiap risiko keamanan tingkat Kritis dan Tinggi memiliki mitigasi.
20. Tidak ada veto aktif dari Security & Privacy Engineer.
21. Untuk proyek yang memproses data pribadi, bagian kepatuhan sudah ditelaah praktisi hukum.

### 5.6 Gerbang 5: Rilis

**Dokumen wajib:** laporan pengujian (unit, integrasi, E2E per journey, regresi, walkthrough per peran dengan tangkapan layar, aksesibilitas, kinerja, dan keamanan), hasil UAT, hasil validasi pakar domain apabila diwajibkan, release notes teknis dan non-teknis, rencana rollback, daftar tindakan penstabilan yang disetujui di muka, checklist kesiapan operasional, changelog, manifest rilis, nomor versi, laporan pemindaian keamanan otomatis, dan hasil uji kinerja.

**Kriteria lulus:**

1. Semua acceptance criteria dalam rilis ini lulus pengujian. Setiap perbaikan cacat atau kerentanan disertai test yang mereproduksi masalahnya: test gagal sebelum perbaikan dan lulus sesudahnya. Apabila test otomatis belum dapat dibuat, QA Engineer menjalankan pengujian manual atas skenario yang menimbulkan masalah dan menyimpan buktinya.
2. **Tidak ada cacat terbuka pada tingkat keparahan apa pun.** Hanya ada tiga pengecualian:
   - cacat tingkat Rendah yang penundaannya sudah disetujui tertulis oleh Pemilik proyek, dengan penanggung jawab dan tenggat;
   - kerentanan dependensi yang perbaikannya belum tersedia dari pembuatnya, apabila mitigasi tertulis sudah diterapkan, tenggat peninjauan ulang ditetapkan, dan pengecualian disetujui Pemilik proyek bersama Security & Privacy Engineer;
   - khusus rilis darurat (Bagian 5.9), cacat lama yang sudah ada di produksi sebelum rilis darurat dibuat, dengan tiga syarat: rilis darurat tidak membawa cacat baru, tidak memperburuk cacat lama, dan setiap cacat lama tercatat di backlog dengan penanggung jawab dan tenggat. Cacat lama tersebut tetap menahan rilis berikutnya yang bukan rilis darurat sampai diperbaiki.

   Utang teknis yang ditunda tercantum di Ringkasan Gerbang.
3. Target cakupan test pada Lampiran A terpenuhi.
4. Pengujian memakai data realistis, minimal 100 record untuk setiap entitas utama atau sesuai angka kebutuhan non-fungsional. Data uji berupa data sintetis atau data yang sudah dianonimkan, bukan data pribadi nyata.
5. Pemeriksaan detail visual dan teks sudah dilakukan pada setiap layar lewat tangkapan layar di ukuran yang ditetapkan skill `standar-desain`: tidak ada salah ketik, tampilan konsisten dengan design system, dan semua state layar tampil benar di perangkat, sistem operasi, browser, dan ukuran layar yang didukung.
6. Hasil uji kinerja memenuhi angka kebutuhan non-fungsional.
7. Pemindaian keamanan otomatis, yaitu analisis kode statis, pemindaian dependensi, dan pemindaian rahasia, sudah dijalankan, dan temuannya diperlakukan sesuai butir 2.
8. Proses pemulihan dari backup sudah diuji dan memenuhi RPO serta RTO.
9. Monitoring, peringatan otomatis, dan pencatatan data untuk pengukuran KPI sudah aktif.
10. Prosedur rollback sudah diuji, dan setiap rilis ditandai "aman di-rollback" atau "tidak aman di-rollback". Rilis yang memuat migrasi data yang tidak dapat dibalik ditandai tidak aman dan wajib memiliki cara penstabilan lain, misalnya feature flag atau mode pemeliharaan. Untuk aplikasi mobile, rilis bertahap, penghentian rilis, dan mekanisme pembaruan paksa sudah siap.
11. Daftar tindakan penstabilan yang disetujui di muka sudah disahkan Pemilik proyek dan dapat dipicu manusia siaga tanpa sesi agent (Bagian 10.2).
12. Untuk aplikasi mobile, aplikasi lulus pengujian di emulator dan perangkat nyata serta siap ditinjau App Store dan Google Play.
13. UAT sudah dijalankan oleh pengguna nyata yang ditunjuk Pemilik proyek, dan hasilnya tidak menyisakan cacat terbuka.
14. Validasi pakar domain sudah dilakukan untuk bagian yang ditandai di Gerbang 1, dan hasilnya tidak menyisakan cacat terbuka.
15. Manifest rilis mencatat nomor versi aplikasi, commit, versi plugin `hidup`, versi Piagam, model AI yang dipakai tim, dan versi tools utama.
16. Tidak ada penundaan aktif dari QA Engineer atau DevOps/SRE.
17. Untuk aplikasi yang memproses data pribadi, perjanjian pemrosesan data sudah disepakati para pihak, dan pejabat atau petugas pelindungan data pribadi sudah ditunjuk apabila diwajibkan (Bagian 5.5 butir 11).

**Kriteria menurut jenis rilis.** Jenis rilis ditentukan oleh jenis perubahan tertinggi di dalamnya. Rilis yang memuat perubahan Minor atau Major, termasuk pembaruan dependensi berjenis Minor atau Major, adalah rilis fitur.

**Tabel kriteria:**

| Jenis rilis | Kriteria yang berlaku |
| --- | --- |
| Rilis fitur (berisi perubahan Minor atau Major) | Semua kriteria |
| Rilis perbaikan (hanya Patch) | Butir 1 sampai 5, 7, 10, 11, 15, dan 16. Butir 6, 8, 9, 12, 13, dan 14 berlaku apabila perbaikan menyentuh bagian yang diuji butir tersebut. Butir 17 berlaku apabila pihak pemroses berubah |
| Rilis pemeliharaan dependensi (hanya pembaruan dependensi berjenis Patch) | Butir 1 sampai 3, 7, 10, 15, dan 16, ditambah seluruh test regresi otomatis. Solution Architect dan QA Engineer menilai dampak pembaruan terhadap butir 6, 8, 9, 11, dan 12; butir yang terdampak wajib diuji, dan hasil penilaiannya dicatat di manifest rilis. Butir 17 berlaku apabila pihak pemroses berubah |
| Rilis darurat | Bagian 5.9 |

### 5.7 Gerbang internal tahap 6 sampai 8

Gerbang internal ditutup oleh Delivery PM untuk setiap user story. Sebuah user story dinyatakan selesai apabila:

1. Semua test lulus dan target cakupan test pada Lampiran A terpenuhi.
2. Code review sudah selesai tanpa temuan Kritis atau Tinggi dan tanpa cacat Sedang yang terbuka.
3. Tampilan sudah diperiksa UX Researcher & Designer dan UI Designer terhadap wireframe, design system, arah desain, dan checklist skill `standar-desain`.
4. State layar yang berlaku sudah diimplementasikan.
5. Dokumen terkait dan matriks keterlacakan sudah diperbarui.
6. Kode lolos checklist skill `standar-kode`.
7. Semua hasil kerja sudah digabungkan ke branch integrasi dan lolos pemeriksaan kepemilikan, tanpa hasil yang ditolak atau pelanggaran yang belum diputuskan.

### 5.8 Penyesuaian menurut tingkat proyek

- **Lite:** Gerbang 2 dan Gerbang 3 boleh digabung, dan analisis tech stack cukup membandingkan dua kandidat.
- **Critical:** sebelum Gerbang 5 wajib dilakukan audit keamanan menyeluruh dan uji penetrasi dasar oleh pelaksana yang tidak menyusun desain keamanan, sebaiknya manusia atau pihak ketiga yang ditunjuk Pemilik proyek.

Bagian 5.6 butir 2 dan butir 5 berlaku di semua tingkat proyek.

### 5.9 Rilis darurat

Rilis darurat (*hotfix*) dipakai untuk dua keadaan: insiden produksi tingkat Kritis atau Tinggi (Bagian 10), dan kerentanan Kritis atau Tinggi pada kode atau dependensi aplikasi yang sudah berjalan, meskipun belum dieksploitasi.

1. Perbaikan dikerjakan di branch hotfix dengan perubahan sekecil mungkin. Pemeriksaan di GitHub belum menerima branch hotfix; jalurnya dirancang dan dicoba sebelum rilis produksi pertama (CR-002 Bagian 6a).
2. Review sebelum deploy minimal dilakukan oleh satu engineer lain dan QA Engineer. Security & Privacy Engineer wajib ikut apabila hotfix menyangkut keamanan atau data pribadi, dan untuk setiap hotfix pada proyek Critical.
3. Sebelum deploy, QA Engineer membuktikan bahwa masalah yang menjadi alasan hotfix sudah teratasi, dengan test yang mereproduksi masalah sesuai Bagian 5.6 butir 1, dan mencatat hasilnya di laporan hotfix. Seluruh test regresi otomatis wajib lulus, dan cakupan test tidak boleh turun. Sebelum deploy, hotfix ditandai "aman di-rollback" atau "tidak aman di-rollback" dan dibuatkan manifest rilis (Bagian 5.6 butir 10 dan 15).
4. Cacat lama yang sudah ada di produksi sebelum hotfix dibuat tidak menahan hotfix, sesuai pengecualian ketiga pada Bagian 5.6 butir 2. Hotfix sendiri wajib tanpa cacat baru.
5. Deploy hotfix disetujui oleh Pemilik proyek atau Pemilik pengganti. Apabila keduanya tidak menjawab dalam batas waktu rantai siaga (Bagian 10.2), yaitu 1 jam untuk tingkat Kritis atau 4 jam untuk tingkat Tinggi sejak pemberitahuan pertama, persetujuan diberikan oleh siaga utama, Pemilik Standar. Apabila pada saat itu siaga utama juga belum menjawab, persetujuan diberikan oleh Pengganti Pemilik Standar. Batas waktu tidak dijumlahkan per urutan. Siaga cadangan 2 tidak berwenang menyetujui deploy hotfix; apabila tidak ada penyetuju yang menjawab, penanganan dibatasi pada tindakan penstabilan. Persetujuan boleh diberikan lewat pesan singkat, asalkan dicatat di log keputusan sesuai Bagian 1.7, dan deploy dipicu oleh manusia dari akunnya sendiri.
6. Paling lambat dua hari kerja setelah rilis, dokumen terkait diperbarui, review penuh dijalankan, dan postmortem disusun apabila rilis berasal dari insiden.

Apabila sebuah perubahan sekaligus memenuhi pemicu Major dan syarat rilis darurat, jalur rilis darurat yang berlaku, dan review Major dijalankan pada butir 6.

## Lampiran A: Target Cakupan Test

Setiap acceptance criteria dan setiap user journey wajib memiliki test otomatis di semua tingkat proyek, sedangkan modul inti proyek Critical wajib tercakup 100% dan lulus *mutation testing* dengan skor minimal 80%.

| Ukuran | Lite | Standard | Critical |
| --- | --- | --- | --- |
| Cakupan baris (*line coverage*) | 85% | 85% | 90% |
| Cakupan cabang (*branch coverage*) | 75% | 75% | 85% |
| Cakupan modul inti, baris dan cabang (autentikasi, otorisasi, skoring atau perhitungan inti, data pribadi, pembayaran) | 95% | 95% | 100% |
| Skor *mutation testing* pada modul inti | Tidak wajib | Tidak wajib | Minimal 80% |
| Acceptance criteria yang memiliki test otomatis | 100% | 100% | 100% |
| User journey yang memiliki E2E test | 100% | 100% | 100% |

**Cara menghitung:**

1. Cakupan baris dan cabang dihitung atas kode yang ditulis tim. Penyebutnya adalah seluruh baris atau cabang kode tersebut setelah dikurangi daftar pengecualian.
2. Daftar modul inti ditetapkan di Gerbang 4 dan dicatat di konfigurasi pengujian.
3. Setiap skenario dalam acceptance criteria, termasuk skenario gagal dan kasus batas, dihitung sebagai satu unit yang wajib memiliki test otomatis.
4. Kode hasil generator dan kode pihak ketiga dikecualikan. Daftar pengecualian dicatat di konfigurasi pengujian, disertai alasan, dan disetujui QA Engineer serta Security & Privacy Engineer.

Cakupan test mengukur persentase kode yang dijalankan oleh test, bukan persentase kode yang benar. Karena itu, mutu test diukur dengan *mutation testing*, yaitu menyisipkan kesalahan kecil secara sengaja ke dalam kode lalu memeriksa apakah test berhasil menangkapnya. Alat yang dipakai mengikuti tech stack, misalnya Stryker untuk JavaScript dan TypeScript, PIT untuk Kotlin dan Java, atau mutmut untuk Python. Ketersediaan dan versi alat dicek ke sumber resmi saat Gerbang 4.

Angka cakupan tidak menggantikan pemeriksaan manual. Walkthrough per peran, pemeriksaan detail visual, dan validasi pakar domain pada Gerbang 5 tetap wajib dilakukan, karena kesalahan tampilan, teks, dan logika bidang tidak terdeteksi oleh cakupan kode.

Untuk stack yang belum memiliki alat *mutation testing* yang matang, misalnya Dart untuk Flutter atau Swift untuk iOS, QA Engineer dan Security & Privacy Engineer menetapkan cara pengganti, yaitu penyisipan kesalahan secara manual pada sampel fungsi modul inti. Cara pengganti tersebut dicatat sebagai ADR dan disetujui Pemilik proyek di Gerbang 4.

## Lampiran B: Kontrol Minimum di Semua Tingkat Proyek

Kontrol berikut tidak boleh diturunkan atau dikecualikan pada tingkat proyek mana pun, termasuk Lite:

1. Larangan PHP.
2. Prinsip 8 dan Bagian 5.6 butir 2.
3. Kriteria yang bersumber dari kewajiban hukum.
4. Tindakan yang wajib disetujui Pemilik (Bagian 1.6) beserta bentuk dan bukti persetujuannya (Bagian 1.7).
5. Review Security & Privacy Engineer untuk setiap urusan keamanan.
6. Pendapat model AI lain untuk perubahan Major.
7. Aturan rahasia dan kredensial (Bagian 6.7).
8. Larangan data pribadi nyata di luar produksi (Bagian 6.9).
9. Minimal satu reviewer yang bukan pembuat dan bukan kontributor di setiap tahap.
10. Larangan agent memasang tools sendiri.
11. Pemeriksaan kepemilikan file setiap commit agent sebelum masuk ke `main` (Bagian 1.10 butir 3).
