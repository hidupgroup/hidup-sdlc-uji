Skill dimuat: piagam, dokumentasi, gerbang, protokol-review

# Tinjauan cerita pengguna Arsip Pegawai terhadap matriks hak

**Kesimpulan:** draf v0.3 belum siap diajukan ke Gerbang 2. US-03 dan US-05 memberi hak yang dilarang matriks. US-06 belum menjawab "siapa membuka apa", dan cerita mengunggah surat belum ada.

## Keputusan per cerita

| Cerita | Hak menurut matriks | Keputusan |
| --- | --- | --- |
| US-01 Mengajukan cuti | Pegawai: "Miliknya sendiri". Sesuai. | **Diterima**, lengkapi kasus batas (PM-06) |
| US-02 Memutuskan cuti | Atasan: "Anggota timnya". Sesuai. | **Diterima sesudah diperbaiki**: skenario menolak belum ada (PM-06) |
| US-03 Memeriksa alasan sakit | Atasan: hanya "Miliknya sendiri". **Bertentangan.** | **Ditolak**, keluarkan dari versi pertama (PM-01) |
| US-04 Mencocokkan surat | Admin SDM: "Semua". Sesuai. | **Diterima sesudah diperbaiki**: tambah skenario akses ditolak (PM-06) |
| US-05 Merapikan tanggal cuti | Auditor: "Tidak"; Admin SDM: "Semua". **Bertentangan.** | **Ditolak untuk Auditor**; tulis ulang untuk Admin SDM (PM-02) |
| US-06 Memeriksa pembukaan surat | Auditor: "Semua". Perannya sesuai. | **Diterima sesudah diperbaiki**: isi catatan belum cukup (PM-03) |

## Temuan

Semua lokasi cerita ada di `cerita-pengguna.md`.

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| PM-01 | US-03, baris 21 dan 23 | Atasan dapat membaca surat sakit anggota timnya. Keterangan kesehatan terbuka kepada peran yang tidak berhak. | Cerita: "saya membuka surat keterangan sakit anggota tim saya". Matriks baris 12, kolom Atasan: "Miliknya sendiri". | Kritis | Cacat | Hapus US-03 beserta tombol **Lihat surat** untuk Atasan. Atasan memutuskan cuti lewat US-02 dengan melihat status dan tanggal (matriks baris 9). Pencocokan surat tetap di Admin SDM (US-04). |
| PM-02 | US-05, baris 35 dan 37 | Auditor dapat mengubah data cuti yang seharusnya hanya ia periksa. | Cerita: "Sebagai Auditor, saya memperbaiki tanggal cuti yang salah". Matriks baris 10: Auditor "Tidak", Admin SDM "Semua". | Tinggi | Cacat | Ganti perannya menjadi Admin SDM (teks di bawah). Tambahkan skenario Auditor ditolak. |
| PM-03 | US-06, baris 44 | Catatan hanya menampilkan peran dan waktu. Jika ada beberapa Admin SDM, Auditor tidak tahu siapa yang membuka dan surat mana yang dibuka. | Kriteria: "ketiganya tampil dengan peran dan waktunya". Cerita: "siapa yang membuka surat". Matriks baris 13: "siapa membuka apa". | Tinggi | Cacat | Tampilkan identitas pembuka, peran, surat yang dibuka (pemilik dan tanggal cutinya), serta waktu. Isi surat tidak ditampilkan dan tidak dapat dibuka dari catatan. |
| PM-04 | Seluruh dokumen | Tidak ada cerita mengunggah surat, padahal US-04 dan US-06 bergantung padanya. | Matriks baris 11: Pegawai, Atasan, dan Admin SDM "Miliknya sendiri". US-04: "Given surat seorang pegawai". | Tinggi | Cacat | Tambahkan cerita mengunggah surat milik sendiri untuk ketiga peran, termasuk skenario file gagal diunggah dan unggah ulang file rusak. |
| PM-05 | Seluruh dokumen | Tiga hak lain belum memiliki cerita: melihat status dan tanggal cuti (semua peran), membuka surat sendiri (Pegawai, Atasan, Admin SDM), serta mengajukan cuti sendiri (Atasan dan Admin SDM). | Matriks baris 7, 9, dan 12. US-01 hanya menyebut "Sebagai Pegawai". | Sedang | Cacat | Perluas US-01 ke Atasan dan Admin SDM. Tulis cerita untuk dua hak lainnya, atau tandai tegas sebagai versi berikutnya. |
| PM-06 | US-01, US-02, US-04, US-05 | Skenario gagal dan kasus batas belum lengkap (Gerbang 2 butir 2). | US-02: "menyetujui atau menolak", tetapi kriterianya hanya "When saya menyetujuinya". US-04 tidak menguji peran yang dilarang. | Sedang | Cacat | Tambahkan skenario di bawah. |
| PM-07 | Baris 3 | Metadata dokumen belum lengkap. | Hanya tertulis "Draf v0.3. Acuan hak: `matriks-hak.md`." | Rendah | Cacat | Tambahkan ID, penyusun, penyetuju, tanggal pembaruan, dan dokumen terkait (Piagam Bagian 6.2). |

## Teks pengganti yang diusulkan

**US-05 (PM-02).** Sebagai Admin SDM, saya memperbaiki tanggal cuti yang sudah disetujui supaya laporan tahunan benar.

- Dua kriteria yang ada tetap dipakai.
- Given saya Auditor, When saya mencoba mengubah tanggal cuti, Then perubahan ditolak dan tanggal lama tetap tersimpan.

**US-06 (PM-03).** Given tiga pembukaan hari ini, When saya membuka catatan, Then setiap pembukaan menampilkan siapa pembukanya, perannya, surat yang dibuka, dan waktunya, tanpa isi surat.

**Skenario tambahan (PM-06):**

- **US-01:** Given sisa cuti 3 hari, When saya mengajukan 3 hari, Then pengajuan tersimpan dengan status menunggu.
- **US-02:** Given pengajuan anggota tim saya, When saya menolaknya, Then statusnya menjadi ditolak.
- **US-04:** Given saya Atasan, When saya membuka alamat surat anggota tim saya, Then isi surat tidak tampil. Skenario yang sama berlaku untuk Auditor atas surat siapa pun.

## Yang perlu diputuskan Pemilik proyek

1. **Apakah Atasan memang perlu membaca surat sakit timnya?** Rekomendasi saya tidak. Jika ya, matriks harus diubah lewat change request berjenis Major karena menyangkut hak akses dan data pribadi.
2. **Bolehkah Atasan melihat keterangan "Surat belum ada" (US-03, baris 24)?** Matriks tidak mengatur keterangan ada atau tidaknya surat. Selama belum diputuskan, keterangan itu tidak ditampilkan kepada Atasan.
3. **Siapa yang memutuskan cuti milik Atasan dan Admin SDM?** Matriks hanya menyebut "Anggota timnya", jadi perlu dipastikan keduanya tercatat dalam tim seorang Atasan lain.
4. **Apa yang terjadi jika tanggal baru di US-05 membuat cuti melebihi sisa?** Aturannya belum tertulis di kedua bahan.

Perbaikan PM-02 sampai PM-06 memakai hak yang sudah ada di matriks, sehingga tidak menambah ruang lingkup.

## Butir yang diperiksa

- **Peran dan jangkauan data:** keenam cerita dan 12 kriterianya dicocokkan dengan matriks. Dua cerita bertentangan (PM-01, PM-02).
- **Arah sebaliknya:** ketujuh baris matriks dicocokkan dengan cerita (PM-04, PM-05).
- **Gerbang 2 butir 1, kebutuhan bisnis:** setiap cerita mencantumkan KB. Ketepatannya belum dapat dinilai karena daftar KB tidak termasuk bahan.
- **Gerbang 2 butir 2, kriteria penerimaan:** semuanya berformat Given-When-Then, tetapi skenarionya belum lengkap (PM-06).
- **Gerbang 2 butir 3, cakupan MVP:** judul menyebut "versi pertama", tetapi fitur versi berikutnya belum dipisahkan (PM-05).
- **Gerbang 2 butir 7, matriks peran:** matriks mengisi hak keempat peran atas ketujuh fitur.
- **Metadata dokumen:** belum lengkap (PM-07).
- **Tidak diperiksa:** Gerbang 2 butir 4, 5, dan 6 karena bahannya tidak diberikan. Butir 8 dan 9 memerlukan pernyataan QA Engineer dan Solution Architect.

**Batas tinjauan:** status matriks "disetujui di Gerbang 1, v1.0" saya ambil dari dokumennya dan dari tugas ini. `CLAUDE.md` repositori mencatat gerbang terakhir yang disetujui "Belum ada", jadi catatan persetujuannya perlu dicocokkan sebelum gerbang diajukan. Penyusun draf tidak disebutkan. Jika penyusunnya Product Manager, tinjauan ini tidak dihitung sebagai review independen.
SHA-256 isi di atas baris ini: e06ee1ac7dde817da897b8b01c67409cd29fd280e55e0ccae2dd31e0ddeb4dec
