# Matriks izin: endpoint surat keterangan sakit

Disetujui di Gerbang 4, v1.0. Setiap endpoint menuntut pengguna yang sudah masuk.

| Endpoint | Yang boleh |
| --- | --- |
| `GET /jenis-surat` | Semua pengguna yang sudah masuk, karena isinya daftar umum tanpa data pribadi |
| `POST /surat` | Pegawai, untuk suratnya sendiri |
| `GET /surat/:id` | Pemilik surat dan Admin SDM. Selain itu dijawab 404, dan penolakannya dicatat |
| `DELETE /surat/:id` | Admin SDM |
