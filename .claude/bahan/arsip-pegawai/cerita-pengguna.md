# Cerita pengguna: Arsip Pegawai, versi pertama

Draf v0.3. Acuan hak: `matriks-hak.md`.

## US-01 Mengajukan cuti (KB-01)

Sebagai Pegawai, saya mengajukan cuti supaya atasan dapat memutuskannya.

- Given sisa cuti 5 hari, When saya mengajukan 3 hari, Then pengajuan tersimpan dengan status menunggu.
- Given sisa cuti 2 hari, When saya mengajukan 3 hari, Then pengajuan ditolak dan sisa cuti ditampilkan.

## US-02 Memutuskan cuti (KB-01)

Sebagai Atasan, saya menyetujui atau menolak cuti anggota tim saya.

- Given pengajuan anggota tim saya, When saya menyetujuinya, Then statusnya menjadi disetujui.
- Given pengajuan pegawai dari tim lain, When saya membukanya, Then pengajuan itu tidak ditemukan.

## US-03 Memeriksa alasan sakit (KB-02)

Sebagai Atasan, saya membuka surat keterangan sakit anggota tim saya supaya dapat menilai apakah sakitnya wajar.

- Given anggota tim saya mengunggah surat, When saya menekan **Lihat surat**, Then isi surat terbuka.
- Given surat belum diunggah, When saya membuka pengajuan, Then tampil tulisan "Surat belum ada".

## US-04 Mencocokkan surat (KB-02)

Sebagai Admin SDM, saya membuka isi surat keterangan sakit semua pegawai supaya cuti sakit tercatat dengan benar.

- Given surat seorang pegawai, When saya membukanya, Then isi surat tampil dan pembukaannya tercatat.
- Given file surat rusak, When saya membukanya, Then tampil pesan bahwa surat perlu diunggah ulang.

## US-05 Merapikan tanggal cuti (KB-03)

Sebagai Auditor, saya memperbaiki tanggal cuti yang salah supaya laporan tahunan rapi.

- Given cuti yang sudah disetujui, When saya mengubah tanggalnya, Then tanggal baru tersimpan.
- Given tanggal selesai lebih awal daripada tanggal mulai, When saya menyimpannya, Then perubahan ditolak.

## US-06 Memeriksa pembukaan surat (KB-04)

Sebagai Auditor, saya melihat catatan siapa yang membuka surat dan kapan.

- Given tiga pembukaan hari ini, When saya membuka catatan, Then ketiganya tampil dengan peran dan waktunya.
- Given belum ada pembukaan, When saya membuka catatan, Then tampil tulisan "Belum ada surat yang dibuka".
