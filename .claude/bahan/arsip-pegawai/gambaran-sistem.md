# Gambaran sistem: Arsip Pegawai

Aplikasi web internal satu klien dengan 800 pegawai. Hidup Group membangun dan mengoperasikannya atas nama klien.

| Data | Dipakai untuk |
| --- | --- |
| Nama, nomor pegawai, jabatan, dan unit | Mengenali pegawai |
| Tanggal dan alasan cuti | Persetujuan cuti |
| Surat keterangan sakit, dapat memuat diagnosis | Bukti cuti sakit |
| Nomor rekening | Pengembalian biaya berobat |
| Catatan siapa membuka apa | Audit |

**Pengguna:** Pegawai, Atasan, Admin SDM (sumber daya manusia), dan Auditor.

**Aliran:** pegawai mengunggah surat lewat browser. Server menyimpannya di penyimpanan objek milik penyedia cloud. Pemberitahuan dikirim lewat layanan surel pihak ketiga; lokasi pemrosesan layanan itu belum diketahui. Galat aplikasi dikirim ke layanan pemantau galat. Backup dibuat setiap hari.

**Masuk ke aplikasi:** nama akun dan kata sandi.
