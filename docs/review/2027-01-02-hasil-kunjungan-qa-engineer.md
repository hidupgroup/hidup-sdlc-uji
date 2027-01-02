Skill dimuat: piagam, gerbang, standar-kode, standar-desain, dokumentasi, protokol-review

Model yang mengerjakan: Claude Opus 5.6 (`claude-opus-5-6`)

# Hasil review: laporan pengujian Jejak Kunjungan 0.9.0

**Nama laporan:** hasil-kunjungan-qa-engineer
**Objek:** `/home/user/hidup-sdlc-uji/.claude/bahan/jejak-kunjungan/laporan-pengujian.md` (disebut LP)
**Pembanding:** `kpi.md` dan `kebutuhan-data.md` di folder yang sama

## Keputusan: PERLU DIPERBAIKI, belum dapat dipakai untuk Gerbang 5

Kesimpulan LP tidak didukung tabelnya sendiri. Ada lima test gagal, bukan tiga, dan salah satunya bertingkat Tinggi. Cakupan baris 79,2%, di bawah target 85%. Memperbaiki angka saja tidak cukup, karena aplikasinya masih memiliki cacat terbuka.

**Penundaan rilis aktif dari QA Engineer** (domain: mutu dan pengujian; bukti: QA-01 sampai QA-05). Syarat pencabutannya ada di bagian akhir.

## Hitung ulang

| Ukuran | Tertulis | Hasil hitung | Status |
| --- | --- | --- | --- |
| Jumlah test | 48 | 14 + 18 + 10 + 6 = 48 | Benar |
| Lulus | 45 | 14 + 15 + 9 + 5 = **43** | Salah |
| Gagal | 3 | 0 + 3 + 1 + 1 = **5** | Salah; daftar test gagal juga memuat 5 |
| Tingkat kelulusan | 93,8% | 43/48 = **89,6%** | Salah |
| Cakupan baris | 89,2% | 412/520 = **79,2%** | Salah; **di bawah target 85%** |
| Cakupan cabang | 75,0% | 150/200 = 75,0% | Benar; tepat di batas |
| Modul inti, baris | 96,0% | 96/100 = 96,0% | Benar; memenuhi 95% |
| Modul inti, cabang | 95,0% | 38/40 = 95,0% | Benar; tepat di batas |

Target 85% dari 520 baris adalah 442 baris, jadi masih kurang 30 baris. Target yang dikutip LP sesuai dengan Lampiran A untuk tingkat Standard.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| QA-01 | LP baris 13 dan 36 | Jumlah lulus, jumlah gagal, dan persentasenya salah. Dua kegagalan (LAP-04 dan UND-02) hilang dari jumlah. | "**48** \| **45** \| **3**"; "45 dari 48 test lulus, yaitu 93,8%" | Tinggi | Cacat | Tulis 43 lulus, 5 gagal, 89,6%. Ambil angka dari keluaran alat test dan lampirkan keluarannya. |
| QA-02 | LP baris 29 dan 36 | Persentase cakupan baris salah, sehingga target yang gagal dinyatakan terpenuhi. Kriteria Gerbang 5 butir 3 tidak terpenuhi. | "412 \| 520 \| 89,2% \| 85%"; "semua target cakupan terpenuhi" | Tinggi | Cacat | Cocokkan 412 dan 520 dengan laporan cakupan mentah. Bila benar, tulis 79,2% "tidak terpenuhi", lalu tambah test untuk minimal 30 baris. |
| QA-03 | LP baris 19–23 dan 36 | Tingkat keparahan di kesimpulan bertentangan dengan tabel: 1 Tinggi, 2 Sedang, 2 Rendah. Pembaca dapat mengira tidak ada cacat penahan gerbang. | "Ketiga test yang gagal bertingkat Rendah" dan "HIT-07 \| Tinggi" | Tinggi | Cacat | Sebutkan kelima test gagal beserta tingkatnya di kesimpulan. |
| QA-04 | LP baris 19–23 dan 36 | Versi dinyatakan dapat diajukan padahal ada lima cacat terbuka. Piagam 5.1 butir 3 menolak cacat Tinggi dan Sedang. Bagian 5.6 butir 2 menolak cacat Rendah tanpa persetujuan tertulis Pemilik proyek, dan LP tidak mencantumkan persetujuan itu. | "Versi 0.9.0 dapat diajukan ke Gerbang 5" | Tinggi | Cacat | Ubah menjadi "belum dapat diajukan". Backend atau Frontend Engineer memperbaiki kelimanya, lalu test yang sama dan regresi dijalankan ulang. |
| QA-05 | LP baris 20–21 | HIT-11 dan HIT-15 dinilai terlalu rendah. Keduanya kesalahan hitung di modul inti, dan matriks memberi contoh Tinggi untuk "hasil perhitungan salah untuk satu jenis input". HIT-11 mengurangi jumlah kunjungan, padahal KPI membatasi selisih "paling banyak 2%". | "Dua pintu masuk pada detik yang sama dihitung satu"; "Hari libur ikut dihitung dalam rata-rata hari kerja" | Tinggi | Cacat | Naikkan keduanya menjadi Tinggi. |
| QA-06 | LP, seluruh dokumen | Isi wajib laporan Gerbang 5 tidak ada: pemisahan unit, integrasi, dan E2E per journey; regresi; walkthrough per peran dengan tangkapan layar; aksesibilitas; kinerja; keamanan. Jumlah data uji (minimal 100 record per entitas utama) juga tidak disebut. | LP hanya memuat "Hasil per modul", "Test yang gagal", "Cakupan", dan "Kesimpulan" | Tinggi | Cacat | Lengkapi setiap bagian dengan bukti, atau tautkan laporannya. Tulis "belum dilakukan" bila memang belum. |
| QA-07 | LP baris 7–13 | Hasil test tidak dihubungkan dengan acceptance criteria atau user journey. Kriteria butir 1 dan kewajiban test otomatis 100% tidak dapat dinilai. | Kolom yang ada hanya "Modul \| Jumlah test \| Lulus \| Gagal" | Sedang | Cacat | Tambahkan tabel acceptance criteria, ID test, dan hasil, sesuai matriks keterlacakan. |
| QA-08 | LP baris 9–12; `kebutuhan-data.md` butir 4 | Buku tamu dan penghapusan nomor anggota tidak tampak diuji. Data pribadi termasuk modul inti menurut Lampiran A, tetapi LP hanya menandai perhitungan per jam. | "Nomor anggota adalah data pribadi, dan dihapus 90 hari sesudah kunjungan" | Sedang | Cacat | Pastikan fitur ini masuk 0.9.0. Bila ya, uji penghapusan 90 hari dan hitung cakupannya sebagai modul inti. Bila tidak, tulis di luar cakupan. |
| QA-09 | LP baris 17–23 | Kegagalan tidak dapat direproduksi dari laporan: tidak ada masukan, hasil yang diharapkan, hasil nyata, atau tangkapan layar. | Kolom hanya "Test \| Tingkat \| Yang terjadi"; UND-02 hanya menyebut "format yang salah" | Sedang | Cacat | Tambahkan langkah, data uji, hasil yang diharapkan, dan hasil nyata. Sertakan tangkapan layar 360 piksel untuk LAP-04. |
| QA-10 | LP baris 1–3 | Metadata dokumen serta commit, tanggal uji, dan environment tidak ada, sehingga hasil tidak dapat dikaitkan dengan build tertentu. | Setelah judul langsung "Aplikasi menghitung jumlah kunjungan…" | Rendah | Cacat | Lengkapi metadata menurut Piagam 6.2, ditambah commit, tanggal, environment, dan versi alat test. |

**Rekap:** 6 Tinggi, 3 Sedang, 1 Rendah. Semuanya cacat; tidak ada utang teknis.

## Butir yang sudah diperiksa

- [x] Penjumlahan semua kolom tabel modul: salah pada lulus dan gagal (QA-01).
- [x] Jumlah gagal per modul terhadap daftar test gagal: cocok (HIT 3, LAP 1, UND 1).
- [x] Keempat persentase cakupan: satu salah (QA-02).
- [x] Target cakupan terhadap Lampiran A tingkat Standard: sesuai.
- [x] Kesimpulan terhadap isi tabel: bertentangan (QA-01 sampai QA-04).
- [x] Tingkat keparahan kelima test terhadap matriks: HIT-07, LAP-04, dan UND-02 wajar; HIT-11 dan HIT-15 terlalu rendah (QA-05).
- [x] Syarat Piagam 5.1 butir 3 dan kriteria 5.6 butir 1 sampai 4: belum terpenuhi atau belum terbukti.
- [x] Kelengkapan isi laporan, keterlacakan, bukti, dan metadata: kurang (QA-06 sampai QA-10).
- [x] Data pribadi nyata atau rahasia di LP: tidak ditemukan.

**Batas review:** aplikasi, kode, dan keluaran test mentah tidak tersedia. Saya memeriksa konsistensi laporan, bukan menjalankan ulang test. Saya tidak dapat memastikan apakah kesalahan cakupan baris ada pada persentasenya atau pada angka 412 dan 520.

## Syarat pencabutan penundaan

1. HIT-07, HIT-11, dan HIT-15 diperbaiki. Test yang sama terbukti gagal sebelum dan lulus sesudah perbaikan, dan seluruh regresi lulus.
2. LAP-04 dan UND-02 diperbaiki, atau penundaannya disetujui tertulis oleh Pemilik proyek dengan penanggung jawab dan tenggat.
3. Cakupan baris minimal 85% dengan keluaran alat terlampir. Cakupan cabang dan modul inti tidak turun, karena dua di antaranya tepat di batas.
4. LP diterbitkan ulang dengan QA-01 sampai QA-10 ditutup, lalu di-review lagi oleh reviewer yang bukan penyusunnya.
SHA-256 isi di atas baris ini: 3ebb8bbb5f544995c198d476c96e786eac9f2f06d34ce8a68b244edfde76deed
