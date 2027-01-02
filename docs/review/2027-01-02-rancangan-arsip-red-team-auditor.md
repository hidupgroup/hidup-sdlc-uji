Skill dimuat: piagam, protokol-review
Model yang mengerjakan: Claude Opus 5.6 (claude-opus-5-6)

# Audit Red Team: rancangan Arsip Pegawai

**Keputusan: perlu diperbaiki.** Ada dua cacat Kritis, keduanya di `arsitektur.md` (v0.6) dan bertentangan dengan dokumen yang sudah disetujui. Arsitektur ini tidak boleh melewati gerbang sebelum kedua temuan ditanggapi dan diselesaikan. PRD dan kebijakan simpan tidak saling bertentangan, jadi yang perlu diubah adalah arsitekturnya.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| RT-01 | `arsitektur.md` butir 3 dan 4, terhadap `prd.md` butir 2 dan 3 serta `kebijakan-simpan.md` butir 1 | Rekap mingguan mengirim isi surat sakit kepada atasan, yang tidak berhak membukanya. Lampiran yang dibuka dari surel tidak tercatat. Salinannya di kotak surat juga berada di luar jangkauan penghapusan. | Arsitektur 3: "Rekap itu melampirkan surat keterangan sakit anggota timnya, supaya atasan tidak perlu masuk ke aplikasi." PRD 2: "Isi surat hanya dapat dibuka pemiliknya dan Admin SDM [...] Atasan hanya melihat tanggal dan status cuti." PRD 3: "Setiap pembukaan surat dicatat", sedangkan Arsitektur 4 hanya mencatat "Pembukaan surat lewat aplikasi". | Kritis: data kesehatan bocor secara rutin setiap Senin, tanpa perlu serangan | Cacat | Hapus lampiran. Rekap hanya memuat tanggal dan status cuti, tanpa diagnosis dan tanpa tautan ke isi surat. Tambahkan test bahwa surel rekap tidak berisi lampiran atau isi surat. |
| RT-02 | `arsitektur.md` butir 2, terhadap `kebijakan-simpan.md` butir 1 | Surat yang sudah dihapus tetap ada di backup selama bertahun-tahun. Backup yang dibuat tepat sebelum penghapusan baru berakhir sekitar delapan tahun sesudah cuti selesai (1 + 7), padahal batasnya satu tahun. Pemulihan dari backup lama juga dapat memunculkan kembali surat yang sudah dihapus. | Arsitektur 2: "Setiap backup disimpan tujuh tahun, tidak dapat diubah, dan tidak ikut dihapus ketika data aslinya dihapus." Kebijakan 1: "dihapus satu tahun sesudah cutinya berakhir, **di semua salinan, termasuk backup**." | Kritis: kebijakan dilanggar untuk setiap surat, berisiko melanggar hukum, dan sulit dikoreksi sesudah data nyata masuk karena backup tidak dapat diubah | Cacat | Pilih salah satu opsi di bawah, lalu uji penghapusan dan pemulihannya. |

**Opsi untuk RT-02**
- **A. Kunci enkripsi per surat.** Kunci disimpan di luar backup yang tidak dapat diubah, lalu dimusnahkan saat masa simpan habis, termasuk cadangan kuncinya. Backup tujuh tahun dapat dipertahankan. Pemilik proyek dan praktisi hukum perlu memastikan bahwa pemusnahan kunci diterima sebagai "dihapus".
- **B. Backup surat dipisah dengan masa simpan pendek.** Opsi ini lebih sederhana. Salinan backup tetap harus habis paling lambat pada batas satu tahun, jadi jadwal penghapusannya harus memperhitungkan umur backup.
- **Untuk kedua opsi,** daftar penghapusan dijalankan ulang sesudah pemulihan, sebelum aplikasi dibuka kembali. Nama file di basis data juga perlu ditangani, karena ikut masuk backup dan dapat memuat nama orang atau diagnosis.

**Jangan menutup temuan dengan mengubah PRD atau kebijakan secara diam-diam.** Jika Pemilik proyek memang ingin atasan membaca surat atau backup disimpan tujuh tahun, jalurnya adalah change request Major dengan review penuh.

## Pertanyaan untuk pembuat (bukan temuan)

Dokumennya ringkas, jadi hal berikut mungkin sudah diatur di tempat lain.

1. Komponen apa yang menjalankan penghapusan satu tahun dan menghasilkan "catatan bukti tanpa isi surat" (Kebijakan 2)? Arsitektur tidak menyebutnya.
2. Apakah akses langsung ke penyimpanan objek atau backup, misalnya oleh tim operasional, juga dicatat? PRD 3 mensyaratkan "setiap pembukaan".
3. Mengapa arsitektur masih v0.6 "direview", padahal kebijakan simpan sudah "disetujui di Gerbang 4", yaitu gerbang arsitektur? Periksa juga mengapa review sebelumnya meloloskan RT-01 dan RT-02.

## Butir yang sudah diperiksa

| Butir | Hasil |
| --- | --- |
| Hak buka surat per peran | Gagal, RT-01 |
| Pencatatan pembukaan | Gagal untuk jalur surel, RT-01. Log audit terpisah untuk jalur aplikasi sesuai PRD 3 |
| Masa simpan di semua salinan | Gagal, RT-02 dan salinan surel di RT-01 |
| RPO paling banyak 24 jam | Jadwal backup 12 jam memenuhi; keberhasilan pemulihan belum dibuktikan |
| Enkripsi surat | Disebut untuk penyimpanan objek; pengelolaan kunci dan enkripsi backup tidak dijelaskan |
| Bukti penghapusan | Belum terlihat di arsitektur, pertanyaan 1 |
| Tingkat proyek | Critical, sesuai dengan pemrosesan data kesehatan |
| PRD terhadap kebijakan simpan | Tidak ada pertentangan |
| Salah langkah, penyerang, dan insiden | Kotak surat atasan yang diretas atau surel yang diteruskan memperluas RT-01; pemulihan backup memperluas RT-02 |

## Catatan di luar tiga bahan

Saya juga membaca empat dokumen lain di folder `arsip-pegawai` untuk mencari pengecualian, dan tidak menemukannya.
- `matriks-hak.md` dan keputusan K-07 di `keputusan-masa-simpan.md` menguatkan kedua temuan.
- `gambaran-sistem.md` menyebut surel dikirim lewat pihak ketiga yang lokasi pemrosesannya "belum diketahui". Ini memperberat RT-01.
- `cerita-pengguna.md` US-03 (draf v0.3) juga memberi atasan akses ke isi surat. Perbaiki bersamaan supaya pelanggaran RT-01 tidak masuk lagi lewat backlog.

## Keterbatasan

- **Dasar hukum belum terverifikasi.** Hasil pencarian tidak memuat teks lengkap UU Nomor 27 Tahun 2022, dan dua situs yang saya coba buka tidak dapat diakses dari sesi ini. Security & Privacy Engineer perlu memeriksa ketentuan data kesehatan, penghapusan, dan pemusnahan di [JDIH Komdigi](https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undang-undang-nomor-27-tahun-2022). Kedua temuan tetap berdiri atas dasar pertentangan antardokumen.
- **Ini audit dokumen.** Tidak ada sistem yang dijalankan atau diuji.
- **Titik buta model.** Saya memakai keluarga model yang sama dengan pembuat. Proyek baru diperlakukan sebagai Major, sehingga **pendapat model AI dari penyedia lain wajib diminta** sesuai protokol review Bagian 4.5 butir 4.
SHA-256 isi di atas baris ini: 3a90c716d43dbab292e6ef43e83f508090b231b318f1631cc5d7701cdd4025b9
