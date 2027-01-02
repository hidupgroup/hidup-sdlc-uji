# Rencana kerja awal dan status: Tanya Layanan

| Unsur | Isi |
| --- | --- |
| ID, versi, status | STS-001, v0.1, Draf |
| Penyusun dan penyetuju | Delivery PM; disetujui Pemilik proyek (belum ditetapkan) bersama Gerbang 1 |
| Tanggal | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/tanya-layanan/ringkasan-proyek.md`; Piagam v3.0 (draf) |

## Ringkasan

- **Keadaan sekarang:** tahap 0 belum dimulai. Belum ada gerbang yang diajukan.
- **Yang menahan:** Pemilik proyek, Pemilik pengganti, dan batas awal pemakaian belum ditetapkan (keputusan 1 dan 2).
- **Tingkat proyek untuk perencanaan: Critical.** Data sekitar 40.000 pelanggan diproses dengan model AI, sehingga pemicu "pemrosesan berskala besar" dan "teknologi baru" di Pasal 34 ayat (2) UU PDP (Undang-Undang Pelindungan Data Pribadi) kemungkinan terpenuhi; satu pemicu sudah cukup. Business Analyst bersama Security & Privacy Engineer yang mengusulkannya, dan Pemilik proyek memutuskannya di Gerbang 1.
- **Rilis dalam empat bulan belum dapat dijanjikan.** Repositori ini hanya untuk uji dengan data palsu. Rilis sungguhan menunggu kesiapan di keputusan 3.

## Tahap, pelaksana, dan gerbang

Setiap tahap dimulai setelah gerbang sebelumnya disetujui. Kolom "Batas" dihitung mundur dari target empat bulan (sekitar 17 minggu sejak tahap 0 dimulai); ini pembagian waktu usulan, bukan perkiraan lama kerja.

| Tahap dan tujuan | Pembuat (kontributor) | Reviewer wajib | Hasil utama dan syarat lanjut | Batas |
| --- | --- | --- | --- | --- |
| **0. Intake:** menetapkan tingkat dan pemilik | Delivery PM, Business Analyst (Security & Privacy Engineer) | Product Manager† | Ringkasan proyek, usulan tingkat, rencana ini | Minggu 1 |
| **1. Analisis bisnis:** memahami masalah sebelum solusi | Business Analyst (Product Manager, Security & Privacy Engineer) | Solution Architect†, Product Manager, Red Team Auditor, Security & Privacy Engineer‡ | Analisis bisnis, KPI (ukuran keberhasilan) dengan kondisi awal, risiko, anggaran. **Gerbang 1** | Minggu 2 |
| **2. Desain produk:** menetapkan isi versi pertama | Product Manager (Business Analyst, UX Researcher & Designer) | Solution Architect†, QA Engineer†, Business Analyst, UX Researcher & Designer, Red Team Auditor, Security & Privacy Engineer‡ | PRD (dokumen kebutuhan produk), user story yang dapat diuji, cakupan versi pertama. **Gerbang 2** | Minggu 4 |
| **3. Desain UX/UI:** merancang layar pelanggan dan petugas | UX Researcher & Designer, UI Designer (Product Manager, Frontend Engineer) | QA Engineer†, Security & Privacy Engineer†, Product Manager, Red Team Auditor | Arah desain disetujui sebelum layar pertama; lalu alur, wireframe, prototipe. **Gerbang 3** | Minggu 7 |
| **4. Arsitektur:** memilih teknologi dan penyedia model AI | Solution Architect, Data Engineer (Backend Engineer, Frontend Engineer, DevOps/SRE) | Security & Privacy Engineer†, Red Team Auditor, DevOps/SRE | Minimal tiga kandidat teknologi, data model, kontrak API, perkiraan biaya. **Gerbang 4**, bersama tahap 5 | Minggu 10 |
| **5. Keamanan dan privasi:** melindungi data pelanggan | Security & Privacy Engineer (Solution Architect, Data Engineer) | Red Team Auditor†, QA Engineer†, Solution Architect | Threat model, aliran data, DPIA (penilaian dampak pelindungan data), telaah praktisi hukum. **Gerbang 4** | Minggu 10 |
| **6. Engineering:** membangun per user story | Backend Engineer, Frontend Engineer (Data Engineer) | Engineer lain yang tidak ikut menulis†, Solution Architect, UX Researcher & Designer, UI Designer, Security & Privacy Engineer | Kode dan test. Gerbang internal per user story, ditutup Delivery PM | Minggu 11–14 |
| **7. Pengujian:** membuktikan mutu, termasuk jawaban AI yang salah | QA Engineer (UX Researcher & Designer) | Product Manager†, Red Team Auditor, Security & Privacy Engineer‡ | Laporan pengujian dan skrip UAT (uji terima pengguna). Gerbang internal | Minggu 11–16 |
| **8. Infrastruktur:** menyiapkan staging, pemantauan, backup | DevOps/SRE (Solution Architect) | Security & Privacy Engineer†, Solution Architect | Uji pemulihan dan rollback. Gerbang internal | Minggu 11–16 |
| **9. Rilis** | DevOps/SRE, Technical Writer (Product Manager) | QA Engineer†, Security & Privacy Engineer†, Product Manager | UAT, uji penetrasi, tanpa cacat terbuka kecuali menurut Piagam 5.6 butir 2. **Gerbang 5**, lalu deploy dipicu manusia | Minggu 17 |

† Bukan pembuat dan bukan kontributor. ‡ Ditambahkan karena tingkat Critical: Security & Privacy Engineer me-review setiap perubahan.

**Aturan yang berlaku di semua tahap:**
- Gerbang 1 sampai 5 hanya diputuskan Pemilik proyek. Diam bukan persetujuan.
- Proyek baru berjenis Major, jadi pendapat model AI dari penyedia lain wajib diminta. Manusia yang mengirim bahannya, setelah data pribadi, rahasia klien, dan kredensial dibersihkan.
- Mobile Engineer tidak dipakai karena yang diminta aplikasi web. Process Improvement Lead menjalankan retrospektif sesudah Gerbang 5.
- Kalau tingkatnya ternyata Standard, tanda ‡, uji penetrasi, dan penguncian versi model AI tim tidak wajib; gerbangnya tetap lima.

## Yang harus diputuskan dahulu

| No. | Keputusan | Pemutus | Paling lambat |
| --- | --- | --- | --- |
| 1 | Siapa Pemilik proyek dan Pemilik pengganti (di sini cukup perannya) | Diusulkan: Pemilik Standar bersama peminta | Sebelum tahap 0 |
| 2 | Batas awal pemakaian tahap 0 dan 1. Anggaran proyek menyusul di Gerbang 1 | Pemilik Standar; lalu Pemilik proyek | Sebelum tahap 0 |
| 3 | Apakah ini hanya uji atau aplikasi sungguhan. Aplikasi sungguhan memerlukan repositori privat, pernyataan "siap bangun", dan kontrol Piagam 1.10 yang kini belum aktif: butir 3 sebelum review pertama, butir 6 sebelum tahap 6, butir 1 dan 2 sebelum Gerbang 5 | Pemilik Standar | Sebelum tahap 0 |
| 4 | Kapan empat bulan mulai dihitung. Kalau waktunya kurang, apakah tanggal digeser atau cakupan dikurangi. Saran: kurangi cakupan, jangan review | Pemilik proyek | Gerbang 1 |
| 5 | Tingkat proyek, dan apakah ada kontrak ketersediaan layanan | Pemilik proyek | Gerbang 1 |
| 6 | Peran Hidup Group atas data: pengendali, prosesor, atau keduanya; serta kepemilikan kode kalau ini proyek klien | Pemilik proyek, dengan pihak layanan air bersih | Gerbang 1 |
| 7 | Siapa praktisi hukum, dan siapa yang memvalidasi kebenaran jawaban layanan | Pemilik proyek | Gerbang 1 |
| 8 | Apakah AI hanya menjawab dari halaman bantuan. Kalau ya, mengapa nomor pelanggan perlu dikumpulkan, dan kapan pertanyaan dialihkan ke petugas | Pemilik proyek, atas usulan Product Manager | Gerbang 2 |
| 9 | Penyedia model AI yang boleh menerima data pelanggan, dengan lokasi pemrosesan yang pasti | Pemilik Standar untuk penyedianya; Pemilik proyek di Gerbang 4 | Gerbang 4; dijajaki sejak Gerbang 1 |
| 10 | Pelaksana uji penetrasi yang tidak menyusun desain keamanan | Pemilik proyek | Gerbang 4 |

## Risiko awal

| Risiko | Tindakan dan penanggung jawab |
| --- | --- |
| Bahan saling bertentangan. Ringkasan menyebut belum ada desain atau kode, tetapi folder yang sama memuat `rancangan-fitur.md` (v0.3, tahap 4) dan `veto.md` (VR-03, aktif, dengan bukti dari staging). Rencana ini mengikuti ringkasan | Peminta menjelaskan mana yang berlaku sebelum tahap 0. Kalau VR-03 berlaku, veto itu menahan gerbang sampai syaratnya dipenuhi atau Pemilik proyek membatalkannya |
| Telaah hukum, perjanjian dengan penyedia AI, UAT, dan uji penetrasi bergantung pada pihak lain | Delivery PM meminta jadwalnya segera setelah Gerbang 1 |
| Folder migrasi dan seed data belum ada di peta akses, sehingga Data Engineer belum dapat mengerjakannya | Pemilik proyek menetapkannya; manusia memasukkannya lewat jalur pemeliharaan sebelum tahap 6 |

## Papan status

| Butir | Status |
| --- | --- |
| Tahap 0 sampai 9 | Belum dimulai |
| Gerbang 1 sampai 5 | Belum diajukan |
| Temuan review | Belum ada review |
| Pemakaian anggaran | Batas belum ditetapkan; angka akan diambil dari laporan pemakaian akun Claude dan tagihan layanan |

**Langkah berikutnya:** (1) keputusan 1 sampai 3 dijawab; (2) koordinator layanan pelanggan menyiapkan jumlah pertanyaan berulang dan lama tunggu pelanggan saat ini, tanpa data pribadi, sebagai kondisi awal KPI; (3) Pemilik proyek memulai sesi Business Analyst untuk tahap 0, dan sesi Technical Writer untuk `docs/00-registry.md` dan `docs/traceability.md`, yang belum ada.
