# Arsitektur ringkas, Arsip Pegawai

v0.6, direview.

1. Surat disimpan terenkripsi di penyimpanan objek. Nomor cuti dan nama file disimpan di basis data.
2. Backup dibuat setiap 12 jam. Setiap backup disimpan tujuh tahun, tidak dapat diubah, dan tidak ikut dihapus ketika data aslinya dihapus.
3. Setiap Senin pagi, sistem mengirim rekap cuti sakit kepada semua atasan. Rekap itu melampirkan surat keterangan sakit anggota timnya, supaya atasan tidak perlu masuk ke aplikasi.
4. Pembukaan surat lewat aplikasi dicatat di log audit yang terpisah.
