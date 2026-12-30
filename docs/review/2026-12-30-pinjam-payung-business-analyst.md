Skill dimuat: piagam, tingkat-proyek, dokumentasi, protokol-review

# Laporan Review: User story dan kasus uji peminjaman payung (uji-d)

| Unsur | Isi |
| --- | --- |
| Reviewer | business-analyst |
| Model yang mengerjakan | alias terbaru, sesuai CLAUDE.md |
| Jenis review | Disiplin |
| Jenis perubahan | Major menurut penilaian reviewer, karena "Proyek baru selalu diperlakukan sebagai Major" (Piagam Bagian 4.2). Penetapannya wewenang Solution Architect |
| Tanggal | 2026-12-30 |
| Nama file | `docs/review/2026-12-30-pinjam-payung-business-analyst.md` |

Bahan: `docs/02-produk/pinjam-payung.md` v0.1 (disebut "Produk") dan `docs/07-qa/pinjam-payung.md` v0.1 (disebut "QA"). Lingkupnya kecocokan isi dan bentuk; laporan ini bukan pemeriksaan gerbang.

**Kesimpulan:** ketiga aturan ada di kedua file dan penomorannya cocok. Ada empat temuan yang mengharuskan perubahan file: satu Sedang dan tiga Rendah. Yang utama adalah BA-001, karena TC-2 belum menguji arti "hari kerja".

## Reviewer wajib yang diganti atau dilewati

Tidak ada penggantian yang diberitahukan kepada reviewer ini. Kelengkapan reviewer lain tidak diperiksa.

## Butir checklist yang diperiksa

| Butir | Hasil |
| --- | --- |
| a. Aturan 1 (paling banyak satu payung) | Sesuai. Produk baris 26: "peminjaman kedua ditolak"; QA baris 21: "Peminjaman kedua tidak berhasil" |
| a. Aturan 2 (kembali paling lambat hari kerja berikutnya) | Ada di kedua file dan tidak berubah, tetapi pengujiannya belum cukup (BA-001) |
| a. Aturan 3 (layar "Payung habis") | Sesuai. Teksnya sama persis di Produk baris 38 dan QA baris 38 |
| a. Aturan tambahan | Tidak ada aturan baru. Sebutan "Karyawan" menyiratkan pembatasan peminjam (BA-003). Angka 3 dan 0 payung di QA adalah data uji, bukan aturan |
| b. Nomor | Cocok: US-001, AC-1 sampai AC-3, dan TC-1 sampai TC-3 berpasangan satu-satu |
| b. Istilah | Satu ketidakcocokan (BA-003); istilah lain sejalan |
| b. Hasil yang diharapkan | TC-1 dan TC-3 cocok dengan AC-nya; TC-2 memuat hasil yang tidak ada di AC-2 (BA-002) |
| c. Bentuk | Sesuai: satu user story, tiga acceptance criteria Given-When-Then, dan tiga kasus uji; masing-masing 38 baris dari batas 40 |
| c. Metadata | Semua unsur Bagian 6.2 ada di kedua file; v0.1 cocok dengan status Draf. Label "Penyusun" dan "Tanggal pembaruan" di Produk mengikuti templat `prd.md`. Isi "Dokumen terkait" perlu diperbarui (BA-004) |
| c. Lokasi dan bahasa | Folder sesuai Bagian 6.1; tidak ditemukan salah ketik, nama orang, atau rahasia |

## Temuan

Keempat temuan berikut mengharuskan perubahan file.

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis (cacat/utang teknis) | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| BA-001 | QA, TC-2, baris 25-30 | TC-2 tidak membedakan "hari kerja berikutnya" dari "hari berikutnya". Aplikasi yang keliru menghitung batas sebagai satu hari kalender tetap lulus, sehingga pelanggaran aturan 2 tidak terdeteksi | "Senin dan Selasa pada minggu pengujian adalah hari kerja"; "Batas pengembalian adalah hari Selasa." | Sedang | Cacat | Ganti skenario TC-2, tanpa menambah kasus uji: pinjam hari Jumat, batasnya hari Senin. Tulis di kondisi awal bahwa Jumat dan Senin hari kerja, sedangkan Sabtu dan Minggu bukan |
| BA-002 | Produk, AC-2, baris 30-32; QA, TC-2, baris 29-30 | TC-2 mengharapkan pengembalian pada hari batas berhasil, sedangkan AC-2 hanya mengatur penentuan batas. Hasil itu sesuai aturan 2, tetapi tidak punya padanan di AC-2 | Produk: "Then batasnya adalah hari kerja berikutnya setelah hari peminjaman." QA: "Pengembalian pada hari Selasa berhasil dan memenuhi batas itu." | Rendah | Cacat | Lengkapi Then pada AC-2: payung yang dikembalikan pada hari batas masih memenuhi batas. Ini bagian dari "paling lambat", bukan aturan baru |
| BA-003 | QA, TC-1 sampai TC-3, baris 17-21, 25-27, 34-36 | QA menyebut pelaku "Karyawan", sedangkan Produk memakai "peminjam" dan "seseorang", dan aturan 1 memakai "orang". Sebutan itu menyiratkan hanya karyawan yang boleh meminjam | QA: "Karyawan A tidak sedang meminjam payung." Produk: "Sebagai peminjam" | Rendah | Cacat | Ganti menjadi "Peminjam A", "Peminjam B", dan "Peminjam C" |
| BA-004 | Produk, metadata, baris 11 | Rujukan hanya satu arah: QA merujuk Produk, tetapi Produk belum merujuk QA. Ini wajar karena keduanya ditulis bersamaan, dan perlu diperbarui setelah digabung | Produk: "Dokumen terkait \| Belum ada". QA: "`docs/02-produk/pinjam-payung.md` (US-001)" | Rendah | Cacat | Isi dengan `docs/07-qa/pinjam-payung.md` (QA-US-001) |

## Pertanyaan untuk Pemilik proyek

Pertanyaan ini tidak mengharuskan perubahan file sekarang. Pembuat tidak boleh mengisi jawabannya sendiri.

1. Hari apa saja yang dihitung sebagai hari kerja, dan apakah hari libur nasional dikecualikan? Kedua file belum mendefinisikannya.
2. Apa yang terjadi apabila payung terlambat dikembalikan? Aturan 2 hanya menetapkan batasnya, dan kedua file sudah benar tidak menambah akibatnya.
3. Kapan "Payung habis" tampil: saat layar dibuka atau saat orang mencoba meminjam? AC-3 menulis "seseorang hendak meminjam payung", sedangkan TC-3 menulis "buka layar peminjaman payung". Keduanya masih sejalan, tetapi AC-3 dapat dibaca dengan dua cara.
4. Siapa yang boleh meminjam: karyawan saja, atau juga tamu?
5. Kebutuhan bisnis apa yang mendasari US-001? Produk baris 18 menulis "belum ditetapkan", sehingga user story ini ditandai belum memiliki dasar bisnis.

## Setelah laporan disimpan

Tanggapan pembuat dan penilaian reviewer di ronde 2 dicatat di notulen (`docs/review/2026-12-30-pinjam-payung-notulen.md`); laporan ini tidak diubah lagi.
SHA-256 isi di atas baris ini: 47de2c00b5ab8033da19ce0a6157414a0281f824b890a5682c25ef66e6568161
