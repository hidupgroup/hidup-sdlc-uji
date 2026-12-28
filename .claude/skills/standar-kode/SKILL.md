---
name: standar-kode
description: Standar mutu kode Hidup Group untuk mencegah kode generik, berlebihan, atau rapuh ("AI slop"). Muat sebelum menulis, mengubah, atau me-review kode aplikasi, migrasi, test, skrip, atau konfigurasi infrastruktur.
---

# Standar Kode Hidup Group

Standar ini berlaku untuk semua kode di proyek Hidup Group. Larangan PHP tetap berlaku untuk apa pun.

Setiap butir diberi **jenis bawaan** menurut Piagam Bagian 4.3: **[C]** berarti cacat, karena memengaruhi perilaku, keamanan, atau kepatuhan pada standar; **[U]** berarti utang teknis, yaitu perbaikan struktur yang tidak mengubah perilaku. Reviewer boleh menaikkan [U] menjadi cacat apabila dampaknya nyata, dengan alasan tertulis. Angka di standar ini adalah **pemicu pemeriksaan**, bukan vonis otomatis: kode yang melewati angka itu wajib diperiksa reviewer, dan hanya menjadi temuan apabila reviewer menilai strukturnya memang bermasalah.

## 1. Kode yang ditulis

1. [U] **Tidak ada kode mati**: fungsi, variabel, import, atau cabang yang tidak dipakai.
2. [U] **Tidak ada kode yang dikomentari** dan tidak ada `TODO` tanpa rujukan backlog, misalnya `TODO(BL-012)`.
3. [U] **Komentar menjelaskan alasan**, bukan mengulang isi kode. Komentar seperti `// get the user` di atas `getUser()` dihapus.
4. [U] **Nama menjelaskan perannya dalam konteks.** Nama umum seperti `data`, `item`, atau `info` boleh dipakai apabila tipe dan lingkupnya sudah membuat maknanya jelas, misalnya `item` di dalam fungsi kecil yang memetakan daftar pesanan. Nama itu tidak boleh dipakai untuk nilai yang maknanya tidak jelas dari konteks. File `utils`, `helper`, atau `manager` yang menampung fungsi tidak berhubungan dipecah sesuai domainnya.
5. [U] **Abstraksi mengikuti kebutuhan, bukan antisipasi.** Kemunculan pola yang sama untuk ketiga kalinya adalah pemicu untuk meninjau abstraksi. Keputusan membuat abstraksi didasarkan pada kesamaan tanggung jawab, kestabilan variasinya, dan biaya pemeliharaan. Interface, factory, atau kode pembungkus untuk satu pemakaian tanpa alasan tertulis adalah temuan.
6. [U] **Fungsi melakukan satu hal.** Fungsi yang lebih dari 40 baris atau memiliki lebih dari tiga tingkat percabangan wajib diperiksa reviewer; dipecah apabila memang melakukan lebih dari satu hal.
7. [U] **Tidak ada nilai ajaib.** Angka dan string yang bermakna dijadikan konstanta bernama.
8. [U] **Duplikasi** diperiksa dengan alat deteksi yang ditetapkan per stack di Gerbang 4 (Bagian 7). Blok yang terdeteksi sama atau hampir sama lebih dari 10 baris, di luar kode hasil generator, diperiksa reviewer dan dicatat sebagai utang teknis dengan rujukan backlog apabila memang duplikasi perilaku.
9. [C] **Kode sesuai arsitektur yang disetujui:** mengikuti ADR dan kontrak API, menghormati batas modul dan domain, tidak membuat ketergantungan silang yang tidak tercatat, memeriksa otorisasi di setiap batas akses, dan memenuhi kebutuhan non-fungsional yang berlaku, termasuk kinerja dan observabilitas (log, metrik, dan pelacakan galat).

## 2. Galat dan data

1. [C] **Setiap galat ditangani sesuai kategorinya.** Blok `catch` kosong, atau yang hanya mencetak log tanpa tindakan, adalah cacat. Perilaku minimum per kategori:

   | Kategori | Perilaku minimum |
   | --- | --- |
   | Validasi masukan | Ditolak di batas sistem dengan pesan yang menyebut bagian yang salah; tidak dicatat sebagai galat sistem |
   | Otorisasi | Ditolak tanpa membocorkan keberadaan data; dicatat untuk audit |
   | Ketergantungan luar (API, layanan pihak ketiga) | Batas waktu ditetapkan; percobaan ulang hanya untuk operasi yang aman diulang; pengguna mendapat pesan yang dapat ditindaklanjuti |
   | Kegagalan sementara (jaringan, kunci basis data) | Dicoba ulang dengan jeda bertahap dan batas jumlah; setelah batas, diperlakukan sebagai kegagalan internal |
   | Kegagalan internal | Transaksi dibatalkan, galat dicatat lengkap di log, pengguna mendapat pesan umum dengan kode rujukan |

2. [C] **Pesan galat ke pengguna** tidak membocorkan detail internal (stack trace, query, path server). Detail itu masuk log.
3. [C] **Log tidak memuat data pribadi, kata sandi, token, atau kunci.** Data yang perlu dilacak di log disamarkan.
4. [C] **Masukan dari luar divalidasi di batas sistem**: request API, form, file unggahan, dan respons layanan pihak ketiga.
5. [C] **Query memakai parameter**, bukan penggabungan string.
6. [C] **Rahasia tidak pernah ditulis di kode**, file konfigurasi yang di-commit, atau riwayat git (Piagam Bagian 6.7).

## 3. Dependensi

1. [C] **Dependensi baru wajib dibenarkan tertulis** di ADR atau change request: masalah yang diselesaikan, alternatif yang dipertimbangkan (termasuk menulis sendiri), status pemeliharaan, lisensi, dan ukuran.
2. [C] **Versi dikunci** lewat lockfile yang di-commit.
3. [C] Paket yang dijalankan lewat `npx`, `uvx`, atau sejenisnya selalu memakai versi tertentu, tidak pernah tanpa versi atau `@latest`.

## 4. Pemeriksaan otomatis

1. [C] **Type checking, linter, formatter, dan alat deteksi duplikasi** dijalankan dengan konfigurasi yang ditetapkan per stack di Gerbang 4 (Bagian 7), lalu dikunci di repositori. Untuk TypeScript, minimal `strict` tanpa `any` dan tanpa `@ts-ignore` kecuali dengan alasan tertulis.
2. [C] **Tanpa peringatan** menurut konfigurasi tersebut. Setiap aturan yang dimatikan, per baris maupun per file, memiliki alasan tertulis, pemilik, dan tanggal evaluasi ulang.
3. Pemeriksaan ini dijalankan sebelum review. Kode yang gagal pemeriksaan tidak diserahkan untuk review.

## 5. Test

1. [C] **Test menguji perilaku**, bukan detail implementasi. Test yang rusak hanya karena nama fungsi internal berubah perlu ditulis ulang.
2. [C] **Test yang hanya berupa snapshot** tidak dihitung dalam target cakupan.
3. [C] **Setiap perbaikan cacat** disertai test yang gagal sebelum perbaikan dan lulus sesudahnya (Piagam Bagian 5.6 butir 1).
4. [C] Test memakai data sintetis, tidak pernah data pribadi nyata.
5. [C] Test tidak bergantung pada urutan eksekusi, jam sistem, atau layanan luar yang tidak di-mock.

## 6. Perubahan dan commit

1. [U] **Satu perubahan, satu tujuan.** Refactor tidak dicampur dengan perubahan perilaku dalam satu commit.
2. [U] **Pesan commit** menyebut apa yang berubah dan alasannya, serta rujukan backlog atau change request apabila ada.
3. [C] Perubahan hanya menyentuh file milik peran yang mengerjakannya (Piagam Bagian 9.6).

## 7. Standar per stack

Lampiran per stack ditetapkan Solution Architect di Gerbang 4 dan dicatat sebagai ADR, sebelum kode pertama ditulis. Isinya wajib: struktur folder, pola yang dipakai, pola yang dilarang, alat type checking, linter, formatter, dan deteksi duplikasi beserta versi dan konfigurasinya, serta ambang lulusnya. Standar untuk sebuah stack tidak dinyatakan lengkap sebelum lampirannya ada. Lampiran tidak boleh melonggarkan Bagian 1 sampai 6.

## 8. Checklist review kode

- [ ] Type check, linter, formatter, dan test lulus tanpa peringatan.
- [ ] Tidak ada kode mati, kode yang dikomentari, atau `TODO` tanpa rujukan.
- [ ] Nama jelas dalam konteksnya; abstraksi beralasan; tidak ada nilai ajaib.
- [ ] Kode sesuai ADR, kontrak API, dan batas modul; otorisasi diperiksa di setiap batas akses.
- [ ] Galat ditangani sesuai kategorinya; pesan ke pengguna tidak membocorkan detail internal.
- [ ] Log, kode, dan konfigurasi bebas rahasia dan data pribadi.
- [ ] Masukan dari luar divalidasi; query memakai parameter.
- [ ] Dependensi baru dibenarkan tertulis dan versinya terkunci.
- [ ] Test menguji perilaku; perbaikan cacat memiliki test reproduksi.
- [ ] Perubahan hanya menyentuh file milik peran pengerja.
- [ ] Tidak ada PHP.
