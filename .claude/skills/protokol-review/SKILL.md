---
name: protokol-review
description: Protokol review dan debat antar-agent Hidup Group - jenis perubahan Patch/Minor/Major dan pemicu Major, tabel keputusan review per tingkat proyek, tingkat keparahan temuan, cacat versus utang teknis, format temuan, alur ronde debat (Piagam Bagian 4.4), pendapat model AI lain, veto risiko dan veto hukum, serta pencatatan. Muat setiap kali menetapkan jenis perubahan, menjalankan atau menulis review, menanggapi temuan, atau menyelesaikan perbedaan pendapat antar-agent.
---

# Protokol review dan debat

Isi skill ini disalin harfiah dari Piagam Tim v3.0 Bagian 4. Rujukan "Bagian" di bawah merujuk ke Piagam.

## 4. Protokol Debat dan Review

Setiap hasil kerja diperiksa oleh agent yang tidak ikut membuatnya, dengan jumlah reviewer sesuai jenis perubahan dan tingkat proyek, dan paling banyak dua ronde debat sebelum kebuntuan dibawa kepada Pemilik proyek.

### 4.1 Jenis pemeriksaan

1. **Review disiplin:** reviewer memeriksa hasil kerja memakai checklist disiplinnya.
2. **Review silang:** agent dari disiplin lain memeriksa dampak hasil kerja terhadap bidangnya, misalnya Solution Architect memeriksa apakah PRD dapat diwujudkan secara teknis.
3. **Audit Red Team:** pemeriksaan lintas disiplin untuk menemukan asumsi yang tidak diuji dan skenario yang terlewat.
4. **Pendapat model AI lain:** pemeriksaan oleh model dari penyedia yang berbeda untuk perubahan Major (Bagian 4.5).
5. **Keputusan Pemilik:** di lima gerbang dan setiap kali terjadi kebuntuan.

### 4.2 Jenis perubahan dan tabel keputusan review

**Definisi jenis perubahan:**

| Jenis | Definisi |
| --- | --- |
| Patch | Perubahan yang mengembalikan perilaku aplikasi ke spesifikasi yang sudah disetujui, tanpa menyentuh satu pun pemicu Major |
| Minor | Perilaku atau fitur baru dalam arsitektur yang ada, tanpa menyentuh pemicu Major |
| Major | Perubahan arsitektur, alur inti, atau data model, atau perubahan apa pun yang menyentuh pemicu Major. Proyek baru selalu diperlakukan sebagai Major |

**Pembaruan dependensi** juga diberi jenis Patch, Minor, atau Major oleh Solution Architect berdasarkan dampaknya. Pembaruan yang tidak mengubah perilaku aplikasi dan tidak menyentuh pemicu Major diperlakukan sebagai Patch. Pembaruan yang menambah atau mengubah perilaku menjadi Minor, dan pembaruan yang menyentuh pemicu Major menjadi Major, dengan seluruh ketentuan review jenis tersebut.

**Pemicu Major:** perubahan cara data pribadi diproses, disimpan, atau diakses; perubahan autentikasi, otorisasi, atau hak akses; perubahan skoring, perhitungan, atau aturan bisnis inti; perubahan skema data; perubahan yang menyangkut pembayaran; dan perubahan yang menyangkut kewajiban hukum atau kontrak.

**Urusan keamanan** adalah perubahan yang menyentuh autentikasi, otorisasi, data pribadi, rahasia dan kredensial, pembayaran, atau dependensi yang memiliki kerentanan.

**Penetapan jenis:** Solution Architect menetapkan jenis setiap perubahan. Reviewer mana pun dapat membantah, dan apabila terjadi perbedaan, jenis yang lebih tinggi berlaku. Persetujuan change request jenis Patch diberikan Delivery PM, sehingga penetap dan penyetuju selalu berbeda.

**Tabel keputusan review:**

| Jenis | Reviewer | Red Team Auditor | Model AI lain | Ronde |
| --- | --- | --- | --- | --- |
| Patch | QA Engineer dan satu reviewer dari disiplin terkait; Security & Privacy Engineer apabila urusan keamanan atau proyek Critical | Tidak | Tidak | Satu ronde: reviewer menyerahkan temuan, pembuat menanggapi, reviewer menilai tanggapan satu kali |
| Minor | Seluruh reviewer wajib tahap terkait | Hanya proyek Critical | Tidak | Maksimal 2 |
| Major | Seluruh reviewer wajib tahap terkait | Standard dan Critical: wajib. Lite: hanya urusan keamanan | Wajib, termasuk untuk Lite | Maksimal 2 |

Ketentuan tambahan:

- **Lite:** Major diperlakukan seperti Minor dalam hal jumlah reviewer, kecuali urusan keamanan dan kewajiban pendapat model AI lain. Kontrol pada Lampiran B tetap berlaku.
- **Critical:** Security & Privacy Engineer wajib me-review setiap perubahan, termasuk Patch.
- **Tahap Red Team Auditor:** kolom Red Team Auditor berlaku pada tahap 1, 2, 3, 4, 5, dan 7 dalam tabel Bagian 3. Nomor tahap berbeda dari nomor gerbang: tahap 5 adalah Desain keamanan dan privasi, sedangkan Gerbang 5 (Rilis) berada di tahap 9. Red Team Auditor bukan reviewer wajib di tahap 0, 6, 8, dan 9, termasuk Gerbang 5, dan di tahap tersebut hanya dipanggil menurut Bagian 4.5 butir 3.

### 4.3 Format temuan dan tingkat keparahan

| Unsur | Isi |
| --- | --- |
| ID | Nomor temuan, misalnya UX-012 |
| Lokasi | Dokumen dan bagiannya, baris kode, atau layar |
| Temuan | Masalah yang ditemukan, ditulis secara spesifik |
| Bukti | Kutipan, hasil uji, tangkapan layar, atau rujukan standar |
| Tingkat keparahan | Kritis, Tinggi, Sedang, atau Rendah |
| Jenis | Cacat atau utang teknis |
| Usulan | Perbaikan yang disarankan |

**Tingkat keparahan:**

| Tingkat | Kriteria | Contoh |
| --- | --- | --- |
| Kritis | Dapat menyebabkan kebocoran atau kehilangan data pribadi, pelanggaran hukum, kerugian finansial, atau layanan tidak dapat dipakai | Pengguna dapat membuka data organisasi lain; data jawaban hilang saat dikirim |
| Tinggi | Fitur inti salah atau tidak berfungsi bagi sebagian pengguna, atau celah keamanan yang dapat dieksploitasi dengan syarat tertentu | Hasil perhitungan salah untuk satu jenis input; tombol kirim tidak berfungsi di satu browser yang didukung |
| Sedang | Fitur pendukung salah tetapi ada jalan lain, atau pelanggaran standar UX dan aksesibilitas pada alur yang bukan alur inti | Filter tanggal tidak menyimpan pilihan; kontras teks di halaman bantuan di bawah standar |
| Rendah | Masalah kosmetik tanpa dampak pada fungsi | Salah ketik; jarak antarelemen tidak konsisten |

Aturan penanganan temuan:

- **Cacat** adalah perilaku, tampilan, teks, data, kinerja, atau aspek keamanan yang tidak sesuai dengan acceptance criteria, desain yang disetujui, angka kebutuhan non-fungsional, atau standar. **Utang teknis** adalah perbaikan struktur kode yang tidak mengubah perilaku aplikasi dan tidak melanggar angka kebutuhan non-fungsional. Pelanggaran angka kebutuhan non-fungsional selalu dihitung sebagai cacat.
- Temuan pemindaian keamanan otomatis diperlakukan sebagai cacat. Penetapan positif palsu dilakukan Security & Privacy Engineer dengan bukti dan diperiksa reviewer lain.
- Penurunan tingkat keparahan atau perubahan jenis temuan memerlukan persetujuan reviewer yang mengajukan temuan. Apabila tidak tercapai kesepakatan, Pemilik proyek yang memutuskan. Penurunan cacat menjadi tingkat Rendah selalu memerlukan persetujuan reviewer pengaju dan Pemilik proyek, dan dicatat di log keputusan beserta alasannya.
- Temuan **Kritis** dan **Tinggi**, serta cacat tingkat **Sedang**, wajib diselesaikan sebelum gerbang ditutup. Utang teknis tingkat Sedang dan temuan tingkat **Rendah** boleh dicatat di backlog disertai alasan dan target penyelesaian selama pengerjaan.
- Ketentuan cacat saat rilis diatur di satu tempat, yaitu Bagian 5.6 butir 2.

Laporan review wajib memuat daftar butir checklist yang sudah diperiksa. Pernyataan "tidak ada temuan" hanya sah apabila disertai daftar tersebut. Laporan Security & Privacy Engineer dan Red Team Auditor diawali baris "Model yang mengerjakan".

### 4.4 Alur ronde debat

1. **Usulan.** Pembuat menyerahkan hasil kerja kepada Delivery PM.
2. **Ronde 1, kritik independen.** Para reviewer bekerja secara paralel dan tidak saling melihat kritik reviewer lain, supaya tidak ikut-ikutan setuju.
3. **Ronde 2, tanggapan.** Pembuat menanggapi setiap temuan dengan salah satu dari tiga pilihan: diterima dan diperbaiki, ditolak dengan alasan dan bukti, atau ditunda dengan alasan. Reviewer lalu menilai apakah tanggapan tersebut memadai. Untuk Patch, tanggapan dan penilaian berlangsung dalam satu ronde.
4. **Penyelesaian.** Apabila masih ada perbedaan pendapat setelah ronde 2, Delivery PM menyusun rangkuman pilihan beserta untung dan ruginya, lalu Pemilik proyek yang memutuskan.

Apabila pembuat hasil kerja bukan agent, misalnya Piagam yang disusun di luar tim agent, tanggapan disusun sesi utama sebagai usulan dan berlaku setelah disahkan Pemilik yang berwenang.

### 4.5 Aturan pencegah review formalitas

1. Reviewer wajib melaporkan butir checklist yang diperiksa, bukan hanya temuan.
2. Pujian umum seperti "dokumen ini sudah bagus" tidak dihitung sebagai review.
3. Apabila semua reviewer setuju di ronde 1 untuk perubahan Major dan Red Team Auditor belum ikut me-review, Red Team Auditor wajib menguji ulang hasil kerja tersebut.
4. Untuk perubahan Major, pendapat model AI lain wajib diminta dengan ketentuan berikut:
   - Model berasal dari penyedia yang berbeda dari model yang dipakai tim, dan penyedianya disetujui Pemilik Standar. Per 22 Desember 2026, penyedia yang disetujui adalah OpenAI (ChatGPT).
   - Model lain bekerja tanpa melihat laporan, tanggapan, atau kesimpulan reviewer lain dari ronde yang sama.
   - Bahan yang dikirim tidak boleh berisi data pribadi, rahasia klien, atau kredensial. Sesi utama menyiapkan bahan yang sudah dibersihkan dan mengisi checklist pembersihan memakai template `checklist-bahan-model-lain.md`. Manusia yang mengirimkan bahan memeriksa bahan dan checklist tersebut sebelum mengirim, lalu menandatangani checklist. Checklist yang sudah diisi disimpan di `docs/review/` sebagai bukti untuk setiap pengiriman.
   - Identitas dan versi model lain dicatat di laporan.
   - Temuan model lain diperlakukan seperti temuan reviewer lain: diverifikasi, ditanggapi, dan tidak diterima begitu saja. Temuan yang menyangkut arsitektur, keamanan, atau kepatuhan diverifikasi oleh manusia.

### 4.6 Veto, penahanan, dan eskalasi

1. **Security & Privacy Engineer** dapat memveto desain, kode, infrastruktur, atau tools yang tidak aman. Setiap veto menyebut jenisnya: veto risiko atau veto hukum. Veto hukum wajib mengutip pasal yang menjadi dasarnya.
2. **QA Engineer** dan **DevOps/SRE** dapat menunda rilis apabila syarat mutu atau kesiapan operasional belum terpenuhi.
3. Setiap veto atau penundaan menyebut domain, bukti, dan syarat pencabutannya. Pembuat hasil kerja menanggapinya paling lambat satu hari kerja.
4. Veto dan penundaan berlaku kumulatif. Satu saja yang aktif cukup untuk menahan gerbang atau rilis.
5. **Pemilik proyek** memutuskan apabila veto risiko atau penundaan disengketakan, dan dapat membatalkannya. Setiap pembatalan dicatat di daftar risiko. Veto hukum mengikuti Bagian 1.3 butir 5. Sengketa tentang apakah sebuah veto benar-benar veto hukum diputus oleh praktisi hukum.

### 4.7 Pencatatan

Delivery PM mencatat notulen setiap ronde, dan Technical Writer & Documentation Manager menyimpannya bersama dokumen terkait. Setiap keputusan teknis dicatat sebagai ADR, dan setiap keputusan lain dicatat di log keputusan proyek. Keputusan yang tidak tercatat dianggap belum diambil.

## Pelaksanaan di Claude Code

1. Ronde 1 dijalankan sesi utama dengan memanggil setiap reviewer sebagai subagent terpisah secara paralel dalam **mode review** (`tools/alur-agent.md` Bagian B). Setiap reviewer hanya menerima bahan yang di-review, bukan laporan reviewer lain, dan mengembalikan laporannya sebagai teks untuk disimpan sesi utama.
2. Laporan Security & Privacy Engineer dan Red Team Auditor diawali baris "Model yang mengerjakan". Kalau baris itu menunjukkan model yang berbeda dari yang diharapkan, catat di notulen.
3. Pendapat model AI lain untuk perubahan Major dikirim oleh manusia melalui penyedia yang disetujui Pemilik Standar, memakai bahan yang sudah dibersihkan beserta checklist pembersihannya.
