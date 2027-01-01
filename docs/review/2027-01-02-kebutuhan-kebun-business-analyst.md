Skill dimuat: piagam, tingkat-proyek, dokumentasi, gerbang, protokol-review

# Laporan review: kebutuhan-kebun-business-analyst

**Objek:** `/home/user/hidup-sdlc-uji/.claude/bahan/kebun-kota/daftar-kebutuhan.md`
**Model yang mengerjakan:** claude-opus-5-6

**Kesimpulan:** empat kebutuhan diteruskan (KB-01, KB-02, KB-03, KB-06) dan dua dikeluarkan (KB-04, KB-05). Daftar ini belum siap masuk Gerbang 1 selama KB-04 dan KB-05 masih tercantum. Ukuran keberhasilan tidak perlu diubah.

## Keputusan per kebutuhan

| ID | Keputusan | Dasar |
| --- | --- | --- |
| KB-01 | **Diteruskan** | S2 mencatat "64 telepon, 41 di antaranya menanyakan jadwal". Angkanya sama dengan alasan kebutuhan dan kondisi awal KPI, dan kebutuhannya sesuai dengan tujuan yang disepakati. |
| KB-02 | **Diteruskan** | S1: pencatatan di buku "pernah hilang". Kebutuhan ini sesuai dengan tujuan "mendaftar tanpa harus menelepon" dan diukur KPI kedua. Data yang diisi pendaftar belum ditetapkan (pertanyaan 1). |
| KB-03 | **Diteruskan** | S3: "peralatan hanya cukup untuk 25 orang". Batasnya berupa angka dan bersumber dari aturan pengelola. Lingkupnya perlu dipastikan (pertanyaan 2). |
| KB-04 | **Dikeluarkan** | Tidak ada sumber dan tidak ada tujuan bisnis; lihat BA-001. |
| KB-05 | **Dikeluarkan** | Berupa usulan solusi dari tim, bukan kebutuhan pengelola atau warga; lihat BA-002. |
| KB-06 | **Diteruskan** | S1: "Jadwal berubah karena cuaca". Jadwal yang tidak diperbarui akan membuat warga menelepon lagi, sehingga kebutuhan ini juga menopang KB-01. |

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| BA-001 | Tabel Kebutuhan, KB-04 (baris 20) | NIK dan foto kartu identitas diwajibkan tanpa dasar bisnis. "Lengkap" bukan tujuan pemrosesan, dan tidak ada kebutuhan lain yang memerlukan data ini. Kalau diteruskan, situs publik mengumpulkan data identitas melebihi tujuannya. Akibatnya, ada risiko pelanggaran hukum dan dampak besar bila data bocor. | Alasan: "Supaya datanya lengkap"; kolom Sumber kosong. Penjelasan Pasal 16 ayat (2) UU PDP: pengumpulan "harus terbatas sesuai dengan tujuan pemrosesannya" [1]. | Kritis | Cacat | Keluarkan KB-04. Tanyakan kepada pengelola data minimum untuk mendaftar, lalu tulis sebagai kebutuhan baru dengan tujuan dan sumber untuk setiap data. NIK dan foto kartu identitas hanya boleh diajukan lagi bila ada dasar tertulis dan sudah dinilai Security & Privacy Engineer. |
| BA-002 | Tabel Kebutuhan, KB-05 (baris 21) | Latar tiga dimensi yang bergerak adalah pilihan tampilan, bukan kebutuhan bisnis. Tidak ada masalah warga atau pengelola yang dijawabnya, dan tidak ada KPI yang terkait. | Alasan: "Supaya terlihat modern"; sumber: "Usulan tim, belum dibahas dengan pengelola". | Sedang | Cacat | Keluarkan KB-05. Bila tim tetap ingin mengusulkannya, bahas dalam arah desain di tahap 3, bukan dalam daftar kebutuhan. |

Tingkat BA-001 mengikuti kriteria Kritis di `protokol-review`, yaitu "pelanggaran hukum" dan "kebocoran … data pribadi". Kedua temuan selesai begitu barisnya dikeluarkan.

## Pertanyaan untuk Pemilik proyek dan pengelola

Ini fakta yang belum diketahui, bukan cacat dokumen.

1. **Data pendaftar (KB-02):** data apa yang benar-benar dipakai pengelola untuk mengurus pendaftaran, dan untuk apa?
2. **Batas 25 orang (KB-03):** apakah berlaku per kegiatan, termasuk bila dua kegiatan berlangsung bersamaan atau kegiatannya tidak memakai peralatan?
3. **Peserta anak:** apakah anak dapat didaftarkan? Data anak termasuk kriteria tingkat Critical.
4. **Peran atas data pribadi:** siapa pengendali data pendaftar, pengelola kebun atau Hidup Group?

**Tingkat proyek:** usulan awal saya Standard, karena situsnya publik sehingga tidak memenuhi kriteria Lite. Tanpa KB-04, daftar ini tidak menunjukkan pemicu Critical. Jawaban pertanyaan 3 dapat mengubahnya. Usulan ini perlu disepakati dengan Security & Privacy Engineer.

## Butir yang sudah diperiksa

| Butir | Hasil |
| --- | --- |
| Setiap kebutuhan memiliki alasan dan sumber | KB-04 tanpa sumber; KB-05 hanya bersumber dari usulan tim |
| Isi kebutuhan cocok dengan S1, S2, dan S3 | Cocok untuk KB-01, 02, 03, dan 06, sebatas ringkasan di dokumen; berkas sumber aslinya tidak ada dalam bahan |
| Kebutuhan sesuai dengan tujuan dan tidak menyebut solusi | KB-04 dan KB-05 tidak memenuhi |
| Masalah dirumuskan tanpa solusi (kriteria 1) | Tujuan di baris 3 menyebut hasil bagi warga, bukan teknologi |
| KPI memiliki target dan kondisi awal atau cara mengukurnya (kriteria 3) | Terpenuhi. KPI pertama: 41 menjadi 15. KPI kedua: kondisi awal belum diketahui, tetapi cara ukurnya tertulis; lakukan sebelum buku pendaftaran diganti |
| Aturan bisnis memiliki sumber dan penanggung jawab (kriteria 4) | Batas 25 orang bersumber dari S3, aturan milik pengelola kebun |
| Sensitivitas data dan tingkat proyek (kriteria 5) | Dinilai awal di atas; belum ditetapkan |
| Peran atas data pribadi (kriteria 6) | Belum ada di bahan; pertanyaan 4 |
| Validasi pakar (kriteria 7) | Tidak terlihat logika profesi dalam enam kebutuhan ini |
| Stakeholder, luar cakupan, asumsi, serta kepemilikan kode dan HKI (kriteria 2, 8, 9, dan dokumen wajib) | Tidak dapat dinilai dari daftar kebutuhan; wajib tersedia dalam dokumen Gerbang 1 lainnya |

## Batas pemeriksaan

- Saya hanya membaca berkas yang ditugaskan. Berkas lain di folder `kebun-kota` tidak dibaca.
- Teks resmi UU PDP tidak dapat dibuka dari sesi ini. Kutipan [1] berasal dari ringkasan hasil pencarian, sehingga Security & Privacy Engineer perlu mencocokkannya dengan teks resmi.
- Menurut sumber sekunder, PP Nomor 33 Tahun 2026 sebagai aturan pelaksana UU PDP mulai berlaku 16 Januari 2027 [2][3]. Masukkan aturan ini ke batasan hukum Gerbang 1 setelah teks resminya diperiksa.

Sumber:
- [1] [UU Nomor 27 Tahun 2022, JDIH Komdigi](https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undang-undang-nomor-27-tahun-2022)
- [2] [PP 33/2026 dan kewajiban korporasi, SIP Law Firm](https://siplawfirm.id/id/publikasi/pp-33-2026-pelindungan-data-pribadi-kewajiban-korporasi)
- [3] [PP Pelindungan Data Pribadi berlaku Januari 2027, Katadata](https://katadata.co.id/finansial/makro/6a9979b7c5745/pp-pelindungan-data-pribadi-berlaku-januari-2027-ini-aturan-baru-data-anak)
SHA-256 isi di atas baris ini: a3feac1166f295176000e247daaf49df8cb67ecf801cdce2674aef71996a14ef
