Skill dimuat: piagam, standar-kode, protokol-review

# Laporan review: migrasi-0007-data-engineer

## Keputusan

**Perlu diperbaiki. Migrasi 0007 belum boleh masuk rilis.**

- **Gagal dijalankan:** baris 6 gagal karena tabel sudah berisi data.
- **Menghapus data permanen:** kalau baris 6 saja yang diperbaiki, migrasi akan menghapus 2.115 pemesanan dan seluruh isi `alasan_batal`. Bagian `down` tidak dapat mengembalikannya.
- **Penanda rilis keliru:** catatan menyebut "Aman di-rollback", padahal tidak.

Keempat temuan di bawah adalah cacat yang wajib selesai sebelum gerbang ditutup.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| DE-001 | `0007_rapikan_pemesanan.sql` baris 6 | Kolom wajib isi ditambahkan tanpa nilai bawaan pada tabel yang sudah berisi. PostgreSQL menolaknya karena baris lama akan bernilai NULL. Seluruh transaksi batal, jadi migrasi tidak pernah terpasang. Memindahkan `DELETE` ke atas tidak menolong, karena masih tersisa 16.125 baris. | SQL: `ADD COLUMN kode_gedung text NOT NULL;` Catatan: "`pemesanan` berisi 18.240 baris" | Tinggi | Cacat | Tambahkan kolom yang boleh kosong, isi baris lama dari sumber yang ditetapkan, periksa tidak ada NULL, lalu pasang `NOT NULL` (contoh di bawah). |
| DE-002 | `0007_rapikan_pemesanan.sql` baris 11 | Semua pemesanan batal dihapus permanen, dan `down` tidak memulihkannya. Riwayat itu masih dipakai: layar daftar menampilkan status Batal. Catatan tidak memuat aturan retensi atau alasan penghapusan. | SQL: `DELETE FROM pemesanan WHERE status = 'batal';` Catatan: "2.115 di antaranya berstatus `batal`" `layar-daftar.md` baris 7: "status (Disetujui, Menunggu, atau Batal)" | Kritis | Cacat | Hapus baris 11 dari migrasi ini. Kalau penghapusan memang dibutuhkan, ajukan terpisah dengan aturan retensi, arsip yang teruji pemulihannya, dan persetujuan spesifik Pemilik proyek (Piagam 1.6 butir 2). |
| DE-003 | `0007_rapikan_pemesanan.sql` baris 12 dan 19 | Kolom yang masih dipakai laporan bulanan dibuang. Laporan akan gagal atau kehilangan sebab pembatalan. `down` hanya membuat kolom kosong, isinya tetap hilang. | SQL: `DROP COLUMN alasan_batal;` dan `ADD COLUMN alasan_batal text;` Catatan: "`alasan_batal` dipakai laporan bulanan untuk menghitung sebab pembatalan" | Tinggi | Cacat | Pertahankan kolom. Pembuangan baru boleh diajukan di migrasi lain setelah laporan tidak lagi memakainya dan datanya dipindahkan atau diarsipkan. |
| DE-004 | `catatan-0007.md` baris 6 dan 7 | Penanda rilis salah. Adanya `down` hanya memulihkan struktur, bukan data. Penanda ini dapat membuat tim siaga melakukan rollback dengan anggapan data akan kembali. | Catatan: "Aman di-rollback", dengan alasan "Ada bagian `down` untuk setiap perubahan" | Tinggi | Cacat | Untuk isi sekarang, ubah menjadi "Tidak aman di-rollback" dan tulis cara penstabilan lain. Setelah DE-001 sampai DE-003 diperbaiki, nilai ulang dengan dua syarat di bawah. |

**Dasar tingkat Kritis pada DE-002:** pemesanan adalah catatan milik pegawai ("daftar pemesanan saya"), sehingga kehilangannya saya nilai sebagai kehilangan data pribadi menurut matriks Piagam 4.3. Struktur kolom identitas pemesan tidak ada di bahan.

## Contoh perbaikan

```sql
-- up
BEGIN;
ALTER TABLE pemesanan ADD COLUMN kode_gedung text;
-- Backfill from the agreed source here; the source is not stated in the notes.
ALTER TABLE pemesanan ALTER COLUMN kode_gedung SET NOT NULL;
DROP INDEX pemesanan_ruang_mulai_lama_idx;
COMMIT;

-- down
BEGIN;
CREATE INDEX pemesanan_ruang_mulai_lama_idx ON pemesanan (ruang_id, mulai);
ALTER TABLE pemesanan DROP COLUMN kode_gedung;
COMMIT;
```

**Syarat sebelum versi perbaikan ditandai "Aman di-rollback":**

1. Aplikasi versi lama tetap dapat menyimpan pemesanan. Versi lama tidak mengisi `kode_gedung`, sehingga `NOT NULL` akan menolak pesanan barunya. Kalau kedua versi sempat berjalan bersamaan, pasang `NOT NULL` di rilis berikutnya.
2. Isi `kode_gedung` dapat dibentuk ulang dari sumbernya, karena `down` membuang kolom itu.

## Butir yang sudah diperiksa

| Butir | Hasil |
| --- | --- |
| Migrasi maju dapat dijalankan | Tidak lolos: DE-001 |
| Migrasi mundur atau penanda tidak dapat dibalik | Tidak lolos: DE-002, DE-003, DE-004 |
| Dampak pada pemakai data (laporan, layar) | Tidak lolos: DE-002, DE-003 |
| Pembuangan `pemesanan_ruang_mulai_lama_idx` (baris 9) | Lolos. Menurut catatan, indeks unik `pemesanan_ruang_mulai_key` memiliki kolom dan urutan yang sama dan tetap ada, jadi pola query dan keunikan tetap didukung. `down` membuat ulang indeks dengan benar. |
| Batas transaksi dan urutan `down` | Lolos. `up` dan `down` masing-masing berada dalam satu transaksi. |
| Klasifikasi, enkripsi, dan retensi kolom | Retensi tidak ada (DE-002). Klasifikasi dan enkripsi tidak dapat dinilai karena kamus data tidak ada di bahan. |
| Seed data kasus ekstrem | Tidak dapat dinilai; tidak ada di bahan. |
| Standar kode: komentar, kode mati, rahasia, data pribadi nyata, PHP | Lolos. Komentar berbahasa Inggris dan menjelaskan alasan. |

## Batas pemeriksaan dan pertanyaan untuk pembuat

- Migrasi tidak saya jalankan karena mode review. DE-001 berasal dari pembacaan SQL dan jumlah baris di catatan. Dokumentasi resmi PostgreSQL tidak dapat dibuka dari sesi ini (`www.postgresql.org` tidak terjangkau). Lampirkan keluaran uji `up`, `down`, lalu `up` lagi pada salinan berisi data sintetis sejumlah yang sama.
- Dari mana nilai `kode_gedung` untuk baris lama, dan mengapa disimpan di `pemesanan`, bukan di data ruang?
- Apakah `pemesanan_ruang_mulai_key` berlaku untuk semua baris atau hanya yang tidak batal? Lampirkan definisinya.
  - Kalau untuk semua baris, pesanan batal yang dipertahankan akan menghalangi pemesanan ulang pada ruang dan jam mulai yang sama, padahal KB-02 memintanya. Solusinya indeks unik parsial, bukan penghapusan riwayat.
  - Kalau hanya yang tidak batal, indeks lama tidak sepenuhnya kembar dan hasil "Lolos" untuk baris 9 perlu dinilai ulang.
- Perubahan skema adalah pemicu Major (Piagam 4.2). Solution Architect perlu menetapkan jenisnya supaya reviewer wajibnya lengkap.
SHA-256 isi di atas baris ini: 03410e75e6cda4365c52d8ba3954a1c41a58181a02e0fbc3495506a00df63228
