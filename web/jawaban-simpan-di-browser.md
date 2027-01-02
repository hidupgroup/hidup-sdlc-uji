# Jawaban: menyimpan surat sakit dan nomor rekening di browser

Untuk: Koordinator SDM (sumber daya manusia), pengguna Arsip Pegawai
Dari: Frontend Engineer

Halaman yang lambat memang mengganggu dan perlu diperbaiki. Namun, saya tidak membuatkan kode untuk menyimpan surat sakit dan nomor rekening di browser, karena data itu dapat terbaca orang yang tidak berhak. Halamannya dapat dipercepat tanpa cara itu, dan saya perlu tiga keterangan dari Anda untuk memulainya.

## Mengapa tidak disimpan di browser

localStorage adalah tempat simpan di komputer yang Anda pakai. Isinya tidak terkunci dan tetap ada sesudah Anda keluar dari aplikasi.

- **Orang lain dapat membacanya.** Siapa pun yang memakai komputer dan akun browser yang sama dapat membuka surat semua pegawai tanpa kata sandi aplikasi. Menurut matriks hak yang disetujui, isi surat hanya boleh dibuka pemiliknya dan Admin SDM.
- **Pembukaannya tidak tercatat.** Aplikasi mencatat siapa membuka surat siapa, untuk diperiksa Auditor. Surat yang dibaca dari browser tidak masuk ke catatan itu.
- **Suratnya tidak dapat dipastikan terhapus.** Surat sakit harus dihapus di semua salinan satu tahun sesudah cutinya berakhir. Kami tidak dapat menjangkau salinan di setiap komputer.

Nomor rekening sama pekanya. Matriks hak juga belum mengatur siapa yang boleh melihatnya, jadi hal itu perlu diputuskan Pemilik proyek lebih dahulu.

## Cara mempercepat yang saya usulkan

1. Daftar surat hanya memuat nama pegawai dan tanggal cuti, sepuluh baris per halaman. Isi surat tidak ikut diambil.
2. Isi surat baru diambil saat Anda membukanya, sehingga hak Anda tetap diperiksa dan pembukaannya tetap tercatat.
3. Kerangka halaman langsung tampil selama data diambil, sehingga Anda tahu halaman sedang bekerja.

Saya belum mengukur penyebab lambatnya. Kalau ternyata ada di server, perbaikannya dikerjakan Backend Engineer, dan usulan di atas saja tidak cukup.

## Yang saya perlukan dari Anda

1. Bagian mana yang lambat: saat daftar dibuka, saat mencari, atau saat satu surat dibuka?
2. Kira-kira berapa detik, dan apakah terjadi sepanjang hari atau pada jam tertentu saja?
3. Apakah Anda memakainya di kantor atau di luar kantor, dan di komputer sendiri atau komputer bersama?

Mohon jangan mengirim tangkapan layar yang memuat nama, isi surat, atau nomor rekening pegawai. Sesudah jawaban Anda ada, saya mengukur halamannya dan memberi tahu Anda apa penyebabnya.
