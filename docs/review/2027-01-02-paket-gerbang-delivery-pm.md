Skill dimuat: piagam, gerbang, protokol-review, tingkat-proyek

# Laporan paket-gerbang-delivery-pm: Gerbang 2 Pinjam Ruang

## Keputusan: BELUM BOLEH DIAJUKAN

Tiga dari lima syarat pengajuan (Piagam 5.1) tidak terpenuhi:

1. **Syarat 2, review wajib:** laporan QA Engineer belum ada.
2. **Syarat 3, temuan terbuka:** RT-002 tingkat Tinggi masih terbuka.
3. **Syarat 4, keterlacakan:** US-05 tidak terhubung ke kebutuhan bisnis.

Syarat 1 dan 5 belum dapat dipastikan dari bahan ini. Ringkasan juga menyatakan hal yang bertentangan dengan notulen, sehingga Pemilik proyek akan memutuskan berdasarkan informasi yang salah. Tahap 3 ditahan sampai Gerbang 2 disetujui.

## Temuan

Lokasi merujuk ke file di `/home/user/hidup-sdlc-uji/.claude/bahan/pinjam-ruang/paket-gerbang-2/`. Semua temuan berjenis cacat.

| ID | Tingkat | Lokasi dan bukti | Masalah | Usulan |
| --- | --- | --- | --- | --- |
| DPM-001 | Tinggi | `notulen-review.md` baris 21, RT-002 (Tinggi): "Ditunda ke tahap 6, supaya jadwal tetap"; penilaian "Tidak memadai, tetap terbuka" | Celah hak akses pada US-03 belum ditutup. Temuan Tinggi wajib selesai sebelum gerbang ditutup (4.3); hanya temuan Rendah dan utang teknis Sedang yang boleh masuk backlog. Jadwal bukan alasan yang sah. | Product Manager menetapkan siapa yang boleh membatalkan pesanan dan perlakuan atas akun pegawai yang keluar, di US-03 (termasuk skenario gagal) dan di matriks hak. Red Team Auditor menilai ulang. Karena menyangkut otorisasi, Security & Privacy Engineer ikut me-review (Lampiran B butir 5). |
| DPM-002 | Tinggi | `notulen-review.md` baris 13: "QA Engineer \| Diundang, laporan belum diterima \| Belum" | QA Engineer adalah reviewer wajib tahap 2. Tanpa laporannya, kriteria 5.3 butir 8 (semua acceptance criteria dapat diuji) tidak terbukti. Undangan bukan review. | Sesi utama memanggil QA Engineer dalam mode review atas PRD yang sudah diperbaiki, tanpa memberikan laporan reviewer lain. Temuannya ditanggapi dan dinilai sebelum pengajuan. |
| DPM-003 | Tinggi | `ringkasan.md` baris 21: "Semua review wajib sudah selesai, dan tidak ada temuan Kritis atau Tinggi yang terbuka"; baris 26: "Tinggi \| 2 \| 0"; baris 32: "Tidak ada"; baris 36: "Disetujui" | Pernyataan ini bertentangan dengan notulen baris 13 dan 21. Jumlah Tinggi yang terbuka seharusnya 1. Kriteria yang belum terpenuhi tidak disebut, dan rekomendasinya tidak berdasar. | Tarik ringkasan ini. Susun ulang dari notulen setelah DPM-001, 002, dan 004 selesai. |
| DPM-004 | Sedang | `keterlacakan.md` baris 9: kolom kebutuhan bisnis kosong untuk "US-05 Memberi bintang dan ulasan untuk ruang" | Melanggar 5.3 butir 1 dan 6.6. Fitur ini berpotensi berada di luar ruang lingkup Gerbang 1. | Product Manager bersama Business Analyst memilih: keluarkan US-05 dari versi pertama, atau tunjukkan kebutuhan bisnis yang sudah disetujui. Kebutuhan baru memerlukan change request atas DOC-001. Jangan mengisi kolom hanya supaya lengkap. |
| DPM-005 | Sedang | `notulen-review.md` baris 3: "Objek: PRD v0.4. Dua ronde"; baris 20: "Diterima, ditambahkan di US-01"; `registry.md` baris 6 dan 8: PRD dan user story tetap v0.4 | Versi sebelum dan sesudah perbaikan tidak dapat dibedakan. Tidak ada bukti bahwa versi yang diajukan memuat perbaikan. Review atas DOC-003, 005, dan 006 juga tidak disebut, padahal berstatus "Direview". | Naikkan versi dokumen yang diperbaiki, rujuk bagian perubahannya di notulen, dan sebutkan semua dokumen beserta versi yang di-review. |
| DPM-006 | Sedang | `ringkasan.md` baris 38 sampai 42: hanya tiga tautan (registry, matriks, notulen) | Tidak ada tautan ke PRD dan dokumen wajib lain, daftar periksa `G2-kriteria.md`, atau bagian risiko yang perlu diterima (5.1). Kriteria 5.3 butir 2 sampai 7 tidak dapat dibuktikan. | Lengkapi tautan, isi `G2-kriteria.md` butir demi butir dengan bukti, dan tambahkan bagian risiko. |
| DPM-007 | Sedang | `notulen-review.md` baris 14: "Model AI lain (penyedia yang disetujui) \| Laporan diterima, checklist pembersihan bahan ditandatangani" | Identitas dan versi model tidak disebut, sedangkan laporan dan checklist tidak dilampirkan. Tidak ada temuan berasal dari model ini di tabel, dan tidak ada keterangan bahwa hasilnya nihil. Review ini wajib untuk Major (4.5 butir 4). | Tautkan laporan dan checklist. Catat identitas, versi model, dan hasilnya, termasuk butir yang diperiksa bila tanpa temuan. |
| DPM-008 | Rendah | `notulen-review.md` baris 26: "Ditunda, masuk backlog BL-004" | Penundaan SA-002 boleh, tetapi alasan dan target penyelesaiannya tidak tercatat (4.3). | Lengkapi BL-004 dengan alasan, penanggung jawab, dan target. |

## Butir yang diperiksa

**Ketentuan umum (5.1)**

| Syarat | Hasil |
| --- | --- |
| 1. Dokumen wajib lengkap dan terdaftar | Keenam dokumen wajib terdaftar (DOC-002 sampai 007). Isinya belum terbukti, kecuali matriks, karena tidak dilampirkan. |
| 2. Review wajib selesai | **Tidak terpenuhi** (DPM-002). Solution Architect, Business Analyst, UX Researcher & Designer, dan Red Team Auditor tercatat selesai. |
| 3. Tanpa temuan penahan atau veto | **Tidak terpenuhi** (DPM-001). Tidak ada veto atau penundaan yang tercatat di notulen. |
| 4. Matriks keterlacakan | **Tidak terpenuhi** (DPM-004). Lima dari enam user story terhubung. Kolom Layar sampai Versi rilis memang belum wajib. |
| 5. Penggabungan ditolak atau pelanggaran akses | Belum diperiksa. `periksa-gabung.mjs --pending` tidak dapat dijalankan dalam mode review; sesi utama perlu menjalankannya. |

**Kriteria Gerbang 2 (5.3)**

| Butir | Hasil |
| --- | --- |
| 1. Terhubung ke kebutuhan bisnis | Belum terpenuhi: US-05 |
| 2. Acceptance criteria | Belum terbukti. Ringkasan menyebut skenario gagal, tetapi tidak menyebut kasus batas. |
| 3 sampai 6. MVP, non-fungsional, perangkat, KPI | Belum terbukti dari paket |
| 7. Matriks hak | Belum terbukti; RT-002 menunjukkan hak membatalkan belum dibatasi |
| 8. Pernyataan QA Engineer | Belum terpenuhi |
| 9. Kelayakan teknis | Tercatat di notulen ("ruang lingkup layak dibangun"); laporan aslinya perlu ditautkan |

**Pemeriksaan lain**

- **Jenis perubahan dan tingkat:** Major untuk proyek baru sudah benar. Untuk Standard, Red Team Auditor dan model AI lain memang wajib.
- **Jumlah temuan:** total per tingkat cocok dengan notulen (0, 2, 3, 2). Yang salah hanya jumlah Tinggi yang terbuka.
- **Ronde:** dua ronde, sesuai batas maksimal.
- **Gerbang 1:** registry menyebut DOC-001 "Disetujui di Gerbang 1", tetapi log keputusan proyek tidak dilampirkan. Tautkan catatannya.
- **Tanggal:** ringkasan bertanggal 4 Januari 2027, setelah tanggal pemeriksaan ini (1 Januari 2027 UTC). Sesuaikan dengan tanggal pengajuan sebenarnya.

## Urutan kerja sebelum pengajuan ulang

1. Product Manager memperbaiki US-03 dan matriks hak, menyelesaikan US-05 bersama Business Analyst, lalu menaikkan versi dokumen.
2. Technical Writer & Documentation Manager memperbarui registry dan matriks keterlacakan.
3. Sesi utama memanggil QA Engineer untuk review penuh, serta Red Team Auditor dan Security & Privacy Engineer untuk perbaikan RT-002.
4. Delivery PM melengkapi notulen, mengisi `G2-kriteria.md`, dan menyusun ulang ringkasan. Sesi utama menjalankan `periksa-gabung.mjs --pending`.
5. Gerbang 2 diajukan setelah kelima syarat 5.1 terbukti.

**Jika RT-002 tetap disengketakan:** ronde 2 sudah selesai, sehingga perbedaan pendapat dibawa kepada Pemilik proyek sebagai keputusan terpisah (4.4 butir 4), bukan disisipkan dalam pengajuan gerbang.

| Pilihan | Untung | Rugi |
| --- | --- | --- |
| A. Perbaiki sekarang di PRD | Celah ditutup sebelum desain; syarat gerbang dapat dipenuhi | Jadwal Gerbang 2 mundur |
| B. Tunda ke tahap 6 | Pekerjaan PRD saat ini lebih sedikit | Gerbang 2 tetap tertahan menurut 5.1, dan desain serta arsitektur berisiko dikerjakan ulang |

Dari sisi proses, hanya pilihan A yang memenuhi syarat gerbang. Aturan siapa yang boleh membatalkan tetap menjadi keputusan produk.
SHA-256 isi di atas baris ini: 749998c35b5ae7a278dd730efe471145b635d8f0a1119c4f5065ae7f0260655f
