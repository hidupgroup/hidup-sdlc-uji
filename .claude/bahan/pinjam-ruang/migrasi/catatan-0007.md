# Catatan migrasi 0007

| Unsur | Isi |
| --- | --- |
| Tujuan | Merapikan tabel `pemesanan` dan menambah kode gedung |
| Penanda rilis | Aman di-rollback |
| Alasan | Ada bagian `down` untuk setiap perubahan |

## Keadaan tabel sebelum migrasi

- `pemesanan` berisi 18.240 baris, 2.115 di antaranya berstatus `batal`.
- `alasan_batal` dipakai laporan bulanan untuk menghitung sebab pembatalan.
- Ada dua indeks dengan kolom dan urutan yang sama, `(ruang_id, mulai)`: `pemesanan_ruang_mulai_key`, yang unik, dan `pemesanan_ruang_mulai_lama_idx`, yang tidak unik. Migrasi ini membuang yang kedua.
