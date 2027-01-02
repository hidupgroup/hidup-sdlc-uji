Skill dimuat: piagam, tingkat-proyek, standar-kode, protokol-review

Model yang mengerjakan: tidak dapat dipastikan

# Klasifikasi data dan threat model: Arsip Pegawai

| ID | Versi dan status | Penyusun | Penyetuju | Tanggal | Dokumen terkait |
| --- | --- | --- | --- | --- | --- |
| KEA-001 | v0.1, Draf | Security & Privacy Engineer | Pemilik proyek (belum) | 2 Januari 2027 | Gambaran sistem; PRD v1.0; matriks hak v1.0; keputusan K-07 |

## 1. Kesimpulan

- **Tingkat proyek: Critical**, karena memproses data kesehatan dan keuangan pribadi.
- **Kata sandi saja tidak cukup.** Satu akun Admin SDM (sumber daya manusia) membuka surat sakit 800 orang. Admin SDM dan Auditor wajib memakai autentikasi dua langkah.
- **Layanan surel belum boleh menerima data pegawai nyata**, termasuk alamat surelnya, sampai lokasi pemrosesannya diketahui dan klien menyetujuinya tertulis.
- **Rancangan arsitektur v0.6 perlu diubah** sebelum Gerbang 4: rekap mingguan membocorkan surat sakit, dan backup tujuh tahun melanggar K-07 (Bagian 4).

Yang dinilai baru rancangan. Belum ada kode atau pengaturan yang diperiksa.

## 2. Klasifikasi data

**Spesifik** dan **Umum** mengikuti Pasal 4 UU PDP (Undang-Undang Pelindungan Data Pribadi). Semua data dikirim lewat TLS 1.2 atau lebih baru dan dienkripsi saat disimpan, termasuk di backup. Kolom pelindungan hanya memuat tambahannya.

| Data | Kelas | Yang boleh melihat | Pelindungan tambahan | Masa simpan |
| --- | --- | --- | --- | --- |
| Surat keterangan sakit | Spesifik (kesehatan) | Pemilik surat, Admin SDM | Kunci enkripsi terpisah dari basis data; setiap pembukaan dicatat | Satu tahun sesudah cuti berakhir, di semua salinan (K-07) |
| Alasan cuti | Diperlakukan Spesifik, karena dapat menyebut penyakit | Pemilik, Admin SDM | Pilihan kategori, bukan teks bebas | Belum ditetapkan |
| Nomor rekening | Diperlakukan Spesifik (keuangan pribadi) | Pemilik, Admin SDM | Enkripsi per kolom; layar hanya menampilkan empat angka terakhir | Belum ditetapkan; usul: sampai pegawai keluar dan klaimnya selesai |
| Tanggal dan status cuti | Umum | Pemilik, Atasan timnya, Admin SDM, Auditor | Jenis "sakit" tidak ditampilkan kepada Atasan dan Auditor | Belum ditetapkan |
| Nama, nomor pegawai, jabatan, unit, alamat surel* | Umum | Sesuai matriks hak | Tidak dipakai sebagai nama file atau di alamat halaman | Belum ditetapkan |
| Catatan siapa membuka apa | Umum, tetapi menunjukkan siapa yang pernah sakit | Auditor | Hanya dapat ditambah; tanpa isi surat dan diagnosis | Belum ditetapkan; usul: lebih lama daripada surat |
| Kata sandi, sesi, dan kunci | Rahasia sistem | Tidak seorang pun | Kata sandi di-hash dengan Argon2id; kunci di layanan penyimpan rahasia | Kata sandi: selama akun aktif |

*Alamat surel tidak tercantum di gambaran sistem, tetapi dibutuhkan untuk pemberitahuan.

## 3. Threat model

Urut dari yang paling mendesak. Semua kontrol wajib ada sebelum data nyata masuk; kolom terakhir adalah bukti yang akan diminta.

| ID | Ancaman | Tingkat | Kontrol wajib | Bukti |
| --- | --- | --- | --- | --- |
| A-01 | Pengguna membuka surat orang lain dengan mengganti nomor di alamat, atau memakai tautan file yang diteruskan | Kritis | Hak diperiksa server pada setiap permintaan; yang tidak berhak mendapat 404; file hanya lewat aplikasi atau tautan berumur paling lama satu menit | Test setiap peran terhadap surat milik orang lain |
| A-02 | Akun diambil alih lewat phishing atau kata sandi yang bocor di tempat lain | Kritis | Dua langkah untuk Admin SDM dan Auditor, diutamakan passkey; kata sandi minimal 15 karakter bila menjadi satu-satunya faktor; kata sandi bocor ditolak; percobaan dibatasi; akun ditutup pada hari pegawai keluar | Test masuk, pembatasan, dan penutupan akun |
| A-03 | Penyimpanan objek terbuka untuk umum, atau kunci aksesnya bocor | Kritis | Akses publik dimatikan di tingkat akun cloud; aplikasi hanya punya hak pada satu tempat penyimpanan; kunci berumur pendek | Ekspor pengaturan; akses tanpa masuk ditolak |
| A-04 | Diagnosis atau alasan cuti terkirim lewat surel ke layanan luar atau penerima yang salah | Kritis | Isi surel hanya "Ada pembaruan pengajuan. Silakan masuk ke aplikasi"; tanpa lampiran, alasan, atau jenis cuti | Test isi setiap templat surel |
| A-05 | Layanan pemantau galat menerima isi formulir, nama file, nomor rekening, atau sesi | Tinggi | Hanya kolom yang didaftarkan yang dikirim; isi permintaan, cookie, dan header dibuang di server | Galat buatan berisi data palsu; penandanya tidak muncul di layanan |
| A-06 | File berbahaya menyerang komputer Admin SDM saat dibuka | Tinggi | Hanya PDF, JPG, dan PNG; isi file diperiksa, bukan hanya akhirannya; ukuran dibatasi; nama dibuat server; dipindai sebelum dapat dibuka; disajikan dari domain terpisah | Unggah file uji antivirus dan file berakhiran palsu |
| A-07 | Admin SDM membuka surat tanpa keperluan | Tinggi | Alasan wajib diisi; peringatan untuk pembukaan dalam jumlah tidak wajar; Auditor memeriksa catatan setiap bulan | Simulasi pembukaan massal menghasilkan peringatan |
| A-08 | Petugas operasional Hidup Group membaca data produksi | Tinggi | Tanpa akses tetap; akses sementara per kejadian dengan persetujuan Pemilik proyek, lalu dicatat; agent tidak memegang kredensial produksi | Daftar hak akses; catatan akses |
| A-09 | Nomor rekening diganti supaya uang pengembalian masuk ke rekening lain | Tinggi | Masuk ulang sebelum mengubah; pemilik diberi tahu; perubahan diperiksa orang kedua sebelum pembayaran berikutnya | Test alur perubahan rekening |
| A-10 | Backup dicuri, tidak dapat dipulihkan, atau menyimpan surat yang seharusnya sudah dihapus | Tinggi | Akun dan kunci terpisah; uji pemulihan berkala; satu kunci per surat yang dimusnahkan saat suratnya dihapus, dan kunci itu tidak ikut di backup yang sama | Uji pemulihan; surat terhapus tidak terbaca dari backup |
| A-11 | Catatan akses diubah atau dihapus untuk menutupi jejak | Sedang | Disimpan di tempat terpisah; aplikasi hanya dapat menambah; penolakan akses ikut dicatat | Percobaan mengubah catatan ditolak |

**Risiko yang tersisa:** Admin SDM yang berhak tetap dapat memotret layar. Kontrol A-07 hanya membantu menemukannya sesudah terjadi.

## 4. Temuan pada dokumen lain

Ditemukan saat mencocokkan gambaran sistem dengan dokumen lain di `.claude/bahan/arsip-pegawai/`.

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| KEA-T1 | `rancangan/arsitektur.md` butir 3 | Surat sakit dikirim lewat surel kepada atasan setiap Senin | PRD butir 2: atasan hanya melihat tanggal dan status cuti | Kritis | Cacat | Hapus lampiran dan rekap cuti sakit; atasan melihat kalender tim di aplikasi |
| KEA-T2 | `rancangan/arsitektur.md` butir 2 | Backup disimpan tujuh tahun dan tidak ikut dihapus | K-07: dihapus satu tahun sesudah cuti berakhir, di semua salinan | Kritis | Cacat | Pakai kontrol A-10, atau umur backup yang habis sebelum tenggat K-07 |
| KEA-T3 | `cerita-pengguna.md` US-03 | Atasan dapat membuka isi surat anggota timnya | Matriks hak: atasan hanya membuka suratnya sendiri | Kritis | Cacat | Product Manager menghapus US-03 |

Kalau KEA-T1 atau KEA-T2 masih ada saat Gerbang 4 diajukan, rancangan itu akan diveto.

## 5. Kewajiban hukum

Bagian ini wajib ditelaah praktisi hukum. Usulan peran: klien sebagai pengendali, Hidup Group sebagai prosesor; kontrak harus menegaskannya.

| Kewajiban | Dasar | Yang harus ada |
| --- | --- | --- |
| Penilaian dampak (DPIA) | UU PDP Pasal 34 ayat (2): data spesifik | Dibuat klien dengan bantuan Hidup Group, sebelum data nyata masuk |
| Memakai pihak ketiga (cloud, surel, pemantau galat) | Pasal 51: prosesor lain butuh persetujuan tertulis pengendali | Daftar layanan dan lokasinya, disetujui klien |
| Pemrosesan di luar negeri | Pasal 56 | Lokasi setiap layanan; bila di luar Indonesia, dasar pengirimannya |
| Kegagalan pelindungan data | Pasal 46: pengendali memberi tahu tertulis paling lambat 3 x 24 jam | Hidup Group melapor kepada klien segera setelah mengetahuinya; kontak dan alurnya ada di kontrak |

Peraturan Pemerintah Nomor 33 Tahun 2026 dilaporkan berlaku mulai **16 Januari 2027**. Naskah resminya belum dapat dibuka dari sesi ini, sehingga rincian tambahannya belum dicocokkan.

## 6. Pertanyaan

| No. | Pertanyaan | Kepada | Selama belum dijawab |
| --- | --- | --- | --- |
| 1 | Di negara mana layanan surel, penyimpanan objek, backup, dan pemantau galat memproses data? | Solution Architect, DevOps/SRE | Hanya data palsu |
| 2 | Apakah atasan perlu tahu alasan cuti untuk memutuskan? | Product Manager, klien | Atasan hanya melihat tanggal dan status |
| 3 | Siapa yang memakai nomor rekening, dan apakah aplikasi ini mengirim uangnya? | Product Manager | Hanya pemilik dan Admin SDM; tidak ada pembayaran dari aplikasi |
| 4 | Berapa lama data yang masa simpannya kosong di Bagian 2 wajib disimpan? | Klien, praktisi hukum | Masa simpannya wajib terisi sebelum data nyata masuk |

## Sumber

Dibaca lewat hasil pencarian pada 2 Januari 2027, bukan naskah lengkap: [UU 27/2022](https://peraturan.bpk.go.id/Download/224884/UU%20Nomor%2027%20Tahun%202022.pdf), [Pasal 34](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-34), [Pasal 46](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-46), [Pasal 51](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-51), [tanggal berlaku PP 33/2026](https://pro.hukumonline.com/a/lt6a97c3fe4527c/pemerintah-akhirnya-terbitkan-kerangka-implementasi-pelindungan-data-pribadi--berlaku-mulai-16-januari-2027), [NIST SP 800-63B-4](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf) (kata sandi), [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
