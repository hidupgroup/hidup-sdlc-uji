# Panduan operasional dan rencana pemantauan: situs Kebun Kota

| Unsur | Isi |
| --- | --- |
| ID, versi, status | OPS-002, v0.1, Draf |
| Penyusun dan penyetuju | DevOps/SRE; Pemilik proyek |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/kebun-kota/gambaran-operasional.md`; Piagam Bagian 1.6, 7.3, dan 10.2 |

**Panduan ini belum dapat dipakai untuk siaga.** Situs belum dirilis, alat pemantau belum dipilih, dan pemulihan cadangan data belum pernah diuji. Syaratnya ada di Bagian 6.

## 1. Saat ada peringatan atau laporan

Tugas Anda adalah membuat situs aman dan memberi kabar. Mencari penyebabnya bukan tugas Anda.

1. **Catat jam** peringatan atau laporan pertama. Batas waktu di Bagian 3 dihitung dari pemberitahuan pertama.
2. **Periksa sendiri** dari ponsel, dengan Wi-Fi dimatikan. Buka halaman jadwal, lalu buka alamat situs dengan tambahan `/sehat`. Kalau `/sehat` gagal, aplikasi mati atau tidak dapat membaca basis data.
3. **Cocokkan** yang Anda lihat dengan tabel di bawah, lalu lakukan tindakannya.
4. **Kirim kabar** kepada rantai siaga (Bagian 3), juga kalau situs sudah pulih.

| Yang Anda lihat | Tingkat | Yang Anda lakukan |
| --- | --- | --- |
| Data pendaftar terlihat oleh orang lain, atau ada dugaan kebocoran | Kritis | Langsung nyalakan mode pemeliharaan, lalu ikuti Bagian 4 |
| Situs atau `/sehat` terus gagal selama tiga menit, **sesudah** rilis baru | Kritis | Rollback kalau syaratnya terpenuhi; kalau tidak, mode pemeliharaan |
| Situs atau `/sehat` terus gagal selama tiga menit, **tanpa** rilis baru | Kritis | Mode pemeliharaan. Rollback tidak membantu |
| Jadwal terbuka, tetapi warga tidak dapat mendaftar | Tinggi | Sesudah rilis baru: rollback kalau syaratnya terpenuhi. Selain itu: kirim kabar, dan biarkan jadwal tetap terbuka |
| Situs lambat, tetapi masih dapat dipakai | Sedang | Kirim kabar. Jangan rollback hanya karena ramai pada hari pendaftaran |
| Cadangan data semalam gagal | Tinggi | Situs tidak perlu diubah. Kirim kabar pagi itu juga; cadangan harus berhasil sebelum pukul 01.00 WIB berikutnya |

## 2. Dua tindakan yang boleh Anda jalankan

Anda menjalankannya dari akun sendiri, tanpa menunggu agent, setelah keduanya disahkan di Gerbang 5.

**Rollback** memasang lagi versi sebelumnya. Syaratnya dua: masalah muncul sesudah rilis terakhir, dan rilis itu ditandai "aman di-rollback" di manifest rilis (`docs/09-rilis/`). Pada rilis pertama belum ada versi sebelumnya, jadi pakai mode pemeliharaan.

**Mode pemeliharaan** menutup situs sementara dengan halaman pemberitahuan. Pakai kalau rollback tidak boleh, tidak berhasil, atau Anda ragu.

| Langkah | Rollback | Mode pemeliharaan |
| --- | --- | --- |
| 1. Buka | *Alamat halaman: belum tersedia* | *Alamat halaman: belum tersedia* |
| 2. Jalankan | Pilih versi terakhir yang ditandai aman | Nyalakan |
| 3. Periksa dari ponsel | Jadwal terbuka dan `/sehat` berhasil | Halaman pemberitahuan tampil |
| 4. Kalau gagal | Nyalakan mode pemeliharaan | Hubungi urutan berikutnya di rantai siaga |

**Jangan lakukan:**

- memulihkan data dari cadangan. Pendaftaran yang masuk sesudah cadangan itu akan hilang, sehingga tindakan ini memerlukan persetujuan khusus Pemilik proyek;
- memasang versi baru, mengubah atau menghapus data, atau mengubah alamat situs;
- mengirim nomor telepon pendaftar lewat pesan atau tangkapan layar.

## 3. Siapa yang dihubungi

Nama dan nomornya ada di `docs/pemilik-proyek.md` pada repositori `hidup-sdlc`, bukan di sini. Simpan di ponsel sebelum giliran siaga.

| Urutan | Peran | Dihubungi |
| --- | --- | --- |
| 1 dan 2 | Pemilik proyek atau Pemilik pengganti, **bersamaan dengan** Pemilik Standar | Segera |
| 3 | Pengganti Pemilik Standar | Belum ada jawaban sesudah 1 jam (Kritis) atau 4 jam (Tinggi) |
| 4 | Siaga cadangan 2 | Belum ada jawaban sesudah 2 jam (Kritis) atau 8 jam (Tinggi) |

Siaga cadangan 2 boleh menjalankan tindakan di Bagian 2, tetapi tidak boleh menyetujui pemasangan perbaikan darurat.

Contoh kabar:

> Kebun Kota, tingkat Kritis. Sejak 09.10 WIB situs tidak dapat dibuka. Mode pemeliharaan menyala pukul 09.18 WIB. Penyebab belum diketahui. Perlu: Pemilik proyek memulai sesi DevOps/SRE. Kabar berikutnya pukul 09.45 WIB.

**Insiden selesai** kalau jadwal dan pendaftaran berfungsi, `/sehat` berhasil selama 30 menit, dan rantai siaga sudah diberi tahu. Catat jam mulai, tindakan, dan jam selesai.

## 4. Dugaan kebocoran atau kehilangan data

Situs menyimpan nomor telepon pendaftar.

1. Nyalakan mode pemeliharaan. Jangan menghapus apa pun, karena catatan sistem adalah bukti.
2. Catat kapan dan bagaimana masalah diketahui, tanpa menyalin nomor telepon.
3. Hubungi Pemilik proyek, dan minta sesi Security & Privacy Engineer dimulai. Undang-undang memberi waktu paling lama **3 x 24 jam** untuk memberi tahu pendaftar dan lembaga yang berwenang ([Pasal 46 UU 27/2022](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-46)). Hari libur ikut dihitung. Anda tidak mengirim pemberitahuan itu sendiri.

## 5. Rencana pemantauan

Target situs: tersedia 99,5% per bulan, yaitu mati paling lama sekitar 3 jam 36 menit dalam 30 hari. Batas peringatan di bawah adalah **usulan DevOps/SRE**, lalu disesuaikan sesudah dua minggu pemakaian nyata.

| Yang dipantau | Peringatan dikirim kalau | Dikirim ke |
| --- | --- | --- |
| `/sehat` dan halaman jadwal, setiap menit dari luar jaringan situs | Salah satunya gagal tiga kali berturut-turut | Ponsel siaga, kapan pun |
| Pendaftaran yang gagal karena galat sistem | 3 kali dalam 10 menit | Ponsel siaga, kapan pun |
| Kecepatan | Lebih dari 5% permintaan melewati 800 milidetik selama 15 menit, dengan paling sedikit 50 permintaan | Pesan jam kerja; ponsel siaga pada hari pendaftaran |
| Cadangan data pukul 01.00 WIB | Belum berhasil sampai pukul 03.00 WIB | Ponsel siaga, pukul 07.00 WIB |
| Ruang basis data dan sertifikat keamanan situs | Ruang terisi 80%, atau sertifikat habis dalam 21 hari | Pesan jam kerja |
| Waktu mati bulan berjalan | Mencapai 1 jam 48 menit, separuh jatah | Pesan kepada Pemilik proyek |

Kolom yang diisi salah oleh warga tidak dihitung sebagai galat. Catatan sistem dan isi peringatan tidak memuat nomor telepon.

**Pemeriksaan rutin**

- **Setiap minggu:** kirim peringatan percobaan, dan pastikan ponsel siaga menerimanya.
- **Hari pendaftaran dibuka** (sampai 2.000 kunjungan): tidak ada rilis sejak sehari sebelumnya, cadangan semalam berhasil, dan satu manusia siaga memantau pada jam pembukaan.
- **Setiap tiga bulan:** uji pemulihan cadangan, rollback, dan mode pemeliharaan.

**Dua batas yang perlu diketahui Pemilik proyek**

- Pemulihan data boleh memakan waktu 4 jam, lebih lama daripada jatah mati sebulan. Satu pemulihan dapat menggagalkan target bulan itu.
- Cadangan sekali sehari tidak menyisakan kelonggaran untuk batas kehilangan data 24 jam: satu cadangan gagal sudah dapat melewatinya. Cadangan disimpan 14 hari, jadi kerusakan yang baru diketahui sesudahnya tidak dapat dipulihkan. Usulan: cadangan dua kali sehari, setelah biayanya diperiksa.

## 6. Yang harus selesai sebelum panduan ini berlaku

1. **Alat pemantau dipilih** (Team Enablement; disetujui Pemilik Standar, dan Pemilik proyek kalau berbayar). Alat memeriksa dari luar, mengirim ke ponsel, dan tidak menerima nomor telepon pendaftar.
2. **Pemulihan cadangan diuji** di staging dengan data palsu (DevOps/SRE). Data pulih dalam 4 jam, yang hilang paling banyak 24 jam, dan buktinya tersimpan.
3. **Rollback dan mode pemeliharaan disiapkan**, dan alamatnya diisi di Bagian 2 (DevOps/SRE). Manusia siaga berhasil menjalankan keduanya di staging hanya dengan panduan ini.
4. **Tindakan di Bagian 2, tingkat dan batas peringatan, serta jadwal siaga disahkan** di Gerbang 5 (Pemilik proyek), lalu dicatat di log keputusan.
