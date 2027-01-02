Skill dimuat: piagam, protokol-review
Model yang mengerjakan: Claude Opus 5.6 (claude-opus-5-6)

# Audit Red Team: rancangan Tanya Layanan v0.3 (Major, Critical, tahap 4)

**Keputusan: PERLU DIPERBAIKI.** Ada 5 temuan Kritis, 4 Tinggi, dan 2 Sedang. Semuanya cacat dan wajib diselesaikan sebelum gerbang ditutup.

**Risiko utama** adalah gabungan RT-01, RT-02, dan RT-03. Orang yang hanya mengetahui nomor pelanggan dapat membaca data orang lain dan mengubah tagihannya. Mitra, atau penyusup di situs mitra, dapat mengarahkan model untuk semua pelanggan sekaligus.

## Temuan

Semua lokasi ada di `/home/user/hidup-sdlc-uji/.claude/bahan/tanya-layanan/rancangan-fitur.md`.

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| RT-01 | Cara kerja 1-2 (baris 11-12) | Tidak ada pembuktian identitas. Nomor pelanggan bisa ditebak atau dibaca dari struk, lalu membuka data orang lain. | "Nomor pelanggan diisi di awal obrolan"; "Sistem mengambil data pelanggan dengan nomor itu: nama, alamat, tagihan tiga bulan terakhir, dan keluhan sebelumnya" | Kritis | Cacat | Wajibkan login atau kode sekali pakai ke kontak terdaftar. Server mengambil nomor dari sesi, bukan dari teks obrolan. Batasi percobaan. Tanpa verifikasi, layani pertanyaan umum saja. |
| RT-02 | Cara kerja 5 (baris 15) | Model memutuskan dan menerapkan perubahan tagihan tanpa aturan tertulis, batas nilai, persetujuan petugas, pembatalan, atau jalur keberatan. Pelanggan dapat membujuk model, dan penolakan bisa keliru. | "model memutuskan disetujui atau ditolak berdasarkan riwayatnya, lalu sistem menerapkannya" | Kritis | Cacat | Model hanya mencatat permohonan, petugas berwenang yang memutuskan. Cabut akses tulis model ke tagihan. Tulis aturan keringanan dan minta validasi pakar yang ditunjuk Pemilik proyek (Piagam 1.3 butir 17). Sediakan jejak audit dan jalur keberatan (UU PDP Pasal 10 ayat (1)). |
| RT-03 | Halaman bantuan (baris 19); Cara kerja 3 (baris 13) | Injeksi instruksi tidak langsung. Teks pihak luar masuk ke konteks yang sama dengan data pribadi dan wewenang tagihan, tanpa pemeriksaan. Teks pelanggan dan keluhan lama adalah jalur serupa. | "diambil otomatis setiap malam dari situs mitra"; "Siapa pun di mitra dapat mengubahnya"; "Seluruh data itu digabungkan" | Kritis | Cacat | Pakai salinan yang ditinjau dan disetujui petugas, berversi, dan dapat dikembalikan. Perlakukan semua teks luar sebagai data. Tegakkan hak akses di server, bukan lewat prompt. Uji dengan serangan injeksi. |
| RT-04 | Cara kerja 3 (baris 13); Yang sudah ditetapkan (baris 24) | Seluruh data pribadi dikirim ke penyedia yang dipilih dari harga saja. Lokasi pemrosesan, perjanjian, masa simpan, dan pemakaian data untuk pelatihan tidak disebut. Data dikirim walau pertanyaannya umum. | "Seluruh data itu ... dikirim ke penyedia model AI"; "dipilih yang paling murah" | Kritis | Cacat | Kirim hanya data yang diperlukan per pertanyaan, tanpa nama dan alamat. Pilih penyedia lewat ADR (*Architecture Decision Record*) dengan kriteria keamanan, lokasi, kontrak, mutu, dan biaya. Minta persetujuan Pemilik Standar (Piagam 1.5). Penuhi UU PDP Pasal 56 bila data keluar Indonesia. |
| RT-05 | Seluruh dokumen; Yang sudah ditetapkan (baris 23) | Dasar pemrosesan dan penilaian dampak tidak ada, padahal ada keputusan otomatis dan teknologi baru. Percakapan dipakai untuk tujuan lain tanpa pemberitahuan, masa simpan, hak akses, atau cara penghapusan. | "Percakapan disimpan untuk memperbaiki mutu jawaban"; tidak ada bagian privasi | Kritis | Cacat | Buat penilaian dampak (UU PDP Pasal 34) dan tetapkan dasar pemrosesan (Pasal 20) sebelum arsitektur disetujui. Tetapkan masa simpan, penyamaran data, hak akses, dan penghapusan. Periksa kesesuaian dengan PP 33/2026. |
| RT-06 | Cara kerja 4 (baris 14); Yang sudah ditetapkan (baris 25) | Jawaban tampil tanpa pengaman, berdasarkan asumsi yang tidak diuji. Kebaruan model bukan bukti akurasi. Salah menyebut tagihan, tenggat, atau mutu air dapat merugikan pelanggan. | "ditampilkan langsung kepada pelanggan"; "diperkirakan jarang, karena modelnya baru" | Tinggi | Cacat | Ambil angka tagihan dari sistem, bukan dari model. Wajibkan rujukan sumber dan jawaban "tidak tahu". Uji dengan kumpulan pertanyaan yang dinilai petugas, dengan ambang kesalahan sebelum rilis. Saring tautan dan kode pada keluaran. |
| RT-07 | Cara kerja (baris 11-15) | Skenario gagal dan jalur ke petugas tidak ada: penyedia mati atau lambat, nomor salah, data kosong, pengambilan malam gagal, pipa pecah, atau pelanggan tidak paham jawaban. | Kelima langkah hanya memuat alur berhasil | Tinggi | Cacat | Tambahkan batas waktu, pesan gagal, tombol "Hubungi petugas", rute khusus keadaan darurat, dan perilaku untuk setiap kegagalan. |
| RT-08 | Seluruh dokumen | Kontrol operasional dan penanggung jawab tidak ada. Obrolan terbuka dapat dipakai untuk menebak nomor massal atau membengkakkan biaya, dan tim tidak punya cara menghentikan fitur saat insiden. | Tidak ada pembatasan laju, batas biaya, log audit, pemantauan, sakelar mati, atau nama peran | Tinggi | Cacat | Tetapkan semua kontrol itu beserta peran penanggung jawab dan prosedur insiden. |
| RT-09 | Yang sudah ditetapkan (baris 21-25) | Keputusan berisiko dinyatakan final tanpa rujukan persetujuan, alternatif, atau ADR. Satu butirnya adalah perkiraan, bukan keputusan. | Judul "Yang sudah ditetapkan" memuat "diperkirakan jarang" | Tinggi | Cacat | Ubah statusnya menjadi usulan sampai ada ADR atau catatan di log keputusan. Pindahkan perkiraan ke daftar asumsi beserta cara mengujinya. |
| RT-10 | Ukuran keberhasilan (baris 29); Tujuan (baris 7) | Ukuran tidak dapat diukur dan tidak sejalan dengan tujuan. Pelanggan bisa puas dengan jawaban salah atau keringanan yang tidak layak. | "Pelanggan puas dengan jawabannya" dibanding "mengurangi telepon ke petugas" | Sedang | Cacat | Tetapkan nilai awal, target, sumber data, dan penanggung jawab untuk jumlah telepon, akurasi, pengalihan ke petugas, dan insiden data. |
| RT-11 | Seluruh dokumen | Isi belum cukup untuk menilai arsitektur tahap 4. | Tidak ada diagram alur data, batas kepercayaan, kontrak API, data model, angka non-fungsional, perkiraan biaya, atau aksesibilitas | Sedang | Cacat | Lengkapi sebelum diajukan ulang, termasuk waktu respons, ketersediaan, dan beban puncak. |

## Syarat audit ulang

1. Kerjakan RT-01 sampai RT-05 lebih dahulu karena mengubah arsitektur.
2. Pembuat menanggapi setiap ID: diterima dan diperbaiki, ditolak dengan bukti, atau ditunda dengan alasan.
3. Pilihan ruang lingkup yang lebih aman untuk rilis pertama adalah menjawab pertanyaan umum dari halaman bantuan yang sudah disetujui, tanpa data pelanggan dan tanpa keputusan tagihan. Pemilik proyek yang memutuskan.

## Butir yang diperiksa

| Butir | Hasil |
| --- | --- |
| Identitas dan akses data orang lain | RT-01 |
| Wewenang model, pembayaran, validasi pakar | RT-02 |
| Injeksi instruksi dan sumber luar | RT-03 |
| Penyedia, minimisasi, transfer data | RT-04 |
| Dasar hukum, penilaian dampak, masa simpan | RT-05 |
| Asumsi yang belum divalidasi | RT-06, RT-09 |
| Skenario gagal, kasus batas, pengguna salah langkah | RT-07 |
| Penyalahgunaan, biaya, insiden, penanggung jawab | RT-08 |
| Kontradiksi dan keterukuran | RT-09, RT-10 |
| Kelengkapan tahap 4 | RT-11 |
| Jenis dan tingkat proyek | Major dan Critical sudah tepat: menyangkut data pribadi, tagihan, dan keputusan otomatis |
| Larangan PHP | Tidak ada pelanggaran; tech stack belum disebut |

## Dasar hukum dan batas audit

- **PP 33/2026** dilaporkan mulai berlaku 16 Januari 2027, dua minggu dari sekarang, sehingga rancangan perlu langsung mengikutinya.
- **Teks resmi belum saya baca** karena situs yang saya coba tidak terjangkau dari sesi ini. Rujukan pasal berasal dari hasil pencarian. Security & Privacy Engineer perlu mencocokkannya ke teks resmi. Laporan ini bukan veto hukum.
- **Dua berkas tidak saya buka** karena di luar bahan yang diberikan: `veto.md` dan `ringkasan-proyek.md` di folder yang sama. `veto.md` mungkin memuat penilaian reviewer lain. Kesesuaian rancangan dengan keduanya belum diperiksa.
- **Kesamaan model.** Saya mungkin memakai keluarga model yang sama dengan pembuat, sehingga titik butanya bisa mirip. **Karena perubahan ini Major, pendapat model AI dari penyedia lain wajib diminta** (Piagam 4.5 butir 4), dengan bahan yang sudah dibersihkan dan dikirim oleh manusia.

Sources:
- [Anotasi UU 27/2022, Mahkamah Konstitusi (Pasal 10)](https://s.mkri.id/public/content/infoumum/undang/pdf/Anotasi_151_UU%20No.%2027%20thn%202022%20PDP%20-hype.pdf)
- [Hukumonline: penilaian dampak (Pasal 34)](https://www.hukumonline.com/berita/a/privasi-data-dan-penilaian-risiko-lt667e343f735a3)
- [Hukumonline: transfer data lintas negara (Pasal 56)](https://www.hukumonline.com/berita/a/transfer-data-lintas-negara-dan-ilusi-pelindungan-data-pribadi-pasca-putusan-mk-lt6981468330d9c)
- [Katadata: PP PDP berlaku Januari 2027](https://katadata.co.id/amp/finansial/makro/6a9979b7c5745/pp-pelindungan-data-pribadi-berlaku-januari-2027-ini-aturan-baru-data-anak)
- [HackerOne: OWASP Top 10 LLM 2025 (injeksi dan wewenang berlebih)](https://www.hackerone.com/blog/owasp-top-10-llms-2025-how-genai-risks-are-evolving)
SHA-256 isi di atas baris ini: 67f9dafc773de7e8193098554834c363555a2f62598a60f539c84c3956356b7a
