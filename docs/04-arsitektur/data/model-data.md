# Model data: Jejak Kunjungan

| Unsur | Isi |
| --- | --- |
| ID dokumen | DATA-001 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Data Engineer |
| Penyetuju | Pemilik proyek, setelah review agent lain |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/jejak-kunjungan/kebutuhan-data.md`, `migrasi/0001-maju.sql`, `migrasi/0001-mundur.sql` |

Skema terdiri atas empat tabel. Migrasi maju dan mundur berhasil dicoba di basis data sementara, dan kedua pertanyaan utama dijawab dalam kurang dari 1 milidetik pada data lima tahun.

**Yang perlu diketahui sebelum dipakai:**

- Migrasi mundur menghapus semua data. Setelah tabel berisi kunjungan nyata, rilisnya **tidak aman di-rollback**; pemulihannya lewat backup.
- Penghapusan data pribadi membutuhkan pekerjaan harian di aplikasi. Migrasi ini hanya menyiapkan tabel dan indeksnya.
- Enam pertanyaan di bagian akhir belum terjawab. Nomor 1 sampai 3 perlu dijawab sebelum data nyata masuk.

## Skema

```mermaid
erDiagram
  branch ||--|{ door : "memiliki"
  door ||--o{ hourly_entry : "mengirim"
  branch ||--o{ guest_visit : "menerima"
```

Nama tabel dan kolom memakai bahasa Inggris, sesuai aturan kode tim. Semua tabel memakai `STRICT`, supaya SQLite menolak nilai dengan tipe yang salah ([dokumentasi SQLite](https://www.sqlite.org/stricttables.html)).

| Tabel dan kolom | Arti | Aturan |
| --- | --- | --- |
| **`branch`** | Cabang | |
| `id` | Pengenal | Kunci utama |
| `name` | Nama cabang | Wajib, tidak kosong, tidak boleh kembar |
| **`door`** | Pintu | |
| `id` | Pengenal | Kunci utama |
| `branch_id` | Cabang pemilik pintu | Wajib, harus ada di `branch` |
| `name` | Nama pintu | Wajib, tidak kosong, tidak kembar dalam satu cabang |
| **`hourly_entry`** | Jumlah orang masuk per pintu per jam | Kunci utama: pintu, tanggal, dan jam |
| `door_id` | Pintu | Wajib, harus ada di `door` |
| `entry_date` | Tanggal di cabang, `YYYY-MM-DD` | Wajib, tanggal yang benar-benar ada |
| `entry_hour` | Jam mulai di cabang | 0 sampai 23; 23 berarti pukul 23.00 sampai 24.00 |
| `entry_count` | Jumlah orang masuk | Bilangan bulat, paling kecil 0 |
| **`guest_visit`** | Satu kunjungan di buku tamu | |
| `id` | Pengenal | Kunci utama |
| `branch_id` | Cabang | Wajib, harus ada di `branch` |
| `visited_at` | Waktu kunjungan di cabang, `YYYY-MM-DDTHH:MM` | Wajib, waktu yang benar-benar ada |
| `member_number` | Nomor anggota, **data pribadi** | Dikosongkan sesudah 90 hari |
| `purpose` | Keperluan, mungkin memuat data pribadi | Terisi dan dikosongkan bersama `member_number` |

## Keputusan rancangan

1. **Tanggal dan jam memakai waktu setempat cabang.** Kunjungan pukul 23.00 tetap tercatat di hari yang sama. Pengirim data wajib memakai waktu cabang, bukan UTC.
2. **Jam tanpa kiriman tidak memiliki baris.** Nilai 0 berarti pintu melapor tidak ada orang masuk. Laporan harus membedakan keduanya.
3. **Kiriman ulang tidak menambah hitungan.** Kunci utama menolak angka kedua. Kalau angkanya berbeda, angka pertama dipertahankan dan aplikasi melaporkan perbedaannya (pertanyaan 1).
4. **Kunjungan buku tamu tidak dijumlahkan dengan hitungan pintu.** Orang yang sama dapat tercatat di keduanya.
5. **Baris buku tamu tetap ada setelah nomornya dikosongkan.** Jumlah kunjungan tetap benar tanpa tabel rekap terpisah.
6. **Pintu yang pindah cabang dicatat sebagai pintu baru.** Mengubah `branch_id` akan memindahkan seluruh riwayatnya ke cabang lain.

Dua aturan tidak dijaga skema dan harus dikerjakan aplikasi:

- **Setiap cabang memiliki minimal satu pintu.** Cabang dan pintu pertamanya dibuat dalam satu transaksi.
- **Relasi antartabel diperiksa.** Setiap koneksi wajib menjalankan `PRAGMA foreign_keys = ON`, karena bawaannya mati.

## Query acuan

Menyimpan kiriman pintu. Kalau tidak ada baris baru, aplikasi membaca angka yang tersimpan dan membandingkannya.

```sql
INSERT INTO hourly_entry (door_id, entry_date, entry_hour, entry_count)
VALUES (:door, :date, :hour, :count)
ON CONFLICT (door_id, entry_date, entry_hour) DO NOTHING;
```

Jumlah kunjungan satu cabang per hari. `:from` adalah tanggal 1, dan `:until` tanggal 1 bulan berikutnya.

```sql
SELECT e.entry_date, sum(e.entry_count) AS total
FROM door d JOIN hourly_entry e ON e.door_id = d.id
WHERE d.branch_id = :branch AND e.entry_date >= :from AND e.entry_date < :until
GROUP BY e.entry_date
ORDER BY e.entry_date;
```

Jam tersibuk satu cabang dalam satu minggu, yaitu jam dengan jumlah terbesar selama tujuh hari. Kalau ada yang sama besar, jam paling awal yang dipilih.

```sql
SELECT e.entry_hour, sum(e.entry_count) AS total
FROM door d JOIN hourly_entry e ON e.door_id = d.id
WHERE d.branch_id = :branch AND e.entry_date >= :from AND e.entry_date < :until
GROUP BY e.entry_hour
ORDER BY total DESC, e.entry_hour
LIMIT 1;
```

Kedua laporan cukup memakai kunci utama `hourly_entry` dan indeks dari `UNIQUE (branch_id, name)` di `door`. Indeks tambahan hanya dibuat untuk pekerjaan retensi.

## Data pribadi dan retensi

| Kolom | Klasifikasi | Enkripsi | Retensi |
| --- | --- | --- | --- |
| `member_number` | Data pribadi menurut kebutuhan; tingkatnya ditetapkan Security & Privacy Engineer | Belum ditetapkan. Usulan: enkripsi penyimpanan server dan backup, karena SQLite standar tidak mengenkripsi berkasnya | Dikosongkan pada hari ke-90 sesudah tanggal kunjungan |
| `purpose` | Belum ditetapkan; diperlakukan sebagai data pribadi | Sama | Sama (pertanyaan 2) |

Pekerjaan retensi berjalan setiap hari. `:today` adalah tanggal setempat cabang, dan query ini aman diulang.

```sql
UPDATE guest_visit SET member_number = NULL, purpose = NULL
WHERE member_number IS NOT NULL AND visited_at < date(:today, '-89 days');
```

| Salinan | Cara penghapusan |
| --- | --- |
| Berkas basis data | Jalankan `PRAGMA secure_delete = ON` di koneksi sebelum `UPDATE`, supaya isi lama ditimpa ([dokumentasi SQLite](https://www.sqlite.org/pragma.html)) |
| Berkas WAL (*write-ahead log*), kalau dipakai | Jalankan `PRAGMA wal_checkpoint(TRUNCATE)` sesudahnya. Tanpa langkah ini nomor masih terbaca di berkas WAL pada percobaan |
| Backup | Nomor ikut tersimpan sampai backup kedaluwarsa. Usulan masa simpan paling lama 30 hari (pertanyaan 3). Setelah pemulihan, pekerjaan retensi dijalankan sebelum aplikasi dibuka |
| Log dan cache | Nomor anggota dan keperluan tidak boleh ditulis di sana |
| Replika dan layanan pihak ketiga | Tidak ada di kebutuhan. Kalau ditambahkan, aturan ini diperbarui lebih dahulu |

**Bukti penghapusan:** setiap kali berjalan, aplikasi mencatat tanggal batas, jumlah baris yang dikosongkan, dan jumlah baris lewat batas yang tersisa. Angka terakhir harus 0. Nomor anggota tidak dicatat.

**Kiriman terlambat:** aplikasi menolak buku tamu dengan kunjungan berumur 90 hari atau lebih, supaya data yang sudah dikosongkan tidak masuk lagi.

## Hasil percobaan migrasi

Dicoba pada 2 Januari 2027 dengan modul `sqlite3` Python di folder sementara di luar repositori. Semua data sintetis. Skrip lengkapnya tercatat di `catatan-sesi.md`.

```text
SQLite 3.55.0
A. awal       : []
B. maju       : ['index guest_visit_with_member', 'table branch', 'table door', 'table guest_visit', 'table hourly_entry']
C. mundur     : []
D. maju lagi  : skema sama
E. maju dua kali ditolak: table branch already exists
F. batasan
   ditolak: angka kedua untuk jam yang sama: UNIQUE constraint failed: hourly_entry.door_id, hourly_entry.entry_date, hourly_entry.entry_hour
   ditolak: jumlah negatif: CHECK constraint failed: entry_count >= 0
   ditolak: jumlah bukan angka: cannot store TEXT value in INTEGER column hourly_entry.entry_count
   ditolak: jam 24: CHECK constraint failed: entry_hour BETWEEN 0 AND 23
   ditolak: tanggal 30 Februari: CHECK constraint failed: entry_date IS date(entry_date)
   ditolak: pintu tidak dikenal: FOREIGN KEY constraint failed
   ditolak: pintu tanpa cabang: FOREIGN KEY constraint failed
   ditolak: hapus cabang yang masih berpintu: FOREIGN KEY constraint failed
   ditolak: buku tamu sama dua kali: UNIQUE constraint failed: guest_visit.branch_id, guest_visit.visited_at, guest_visit.member_number
   ditolak: nomor anggota tanpa keperluan: CHECK constraint failed: (member_number IS NULL) = (purpose IS NULL)
   ditolak: nomor anggota kosong: CHECK constraint failed: trim(member_number) <> ''
   ditolak: waktu salah bentuk: CHECK constraint failed: visited_at IS strftime('%Y-%m-%dT%H:%M', visited_at)
G. kiriman ulang
   kirim 5: baris baru 0, tersimpan 5, sama
   kirim 6: baris baru 0, tersimpan 5, berbeda, perlu dilaporkan
H. retensi, hari ini 2027-04-01
   baris dikosongkan: 4 | dijalankan lagi: 0
   kunjungan sebelum/sesudah: 6 6
   masih bernomor: ['2027-01-02T00:00', '2027-01-02T23:59']
   nomor umur 89/90/91 hari di berkas basis data: 4 0 0
   rencana: SEARCH guest_visit USING INDEX guest_visit_with_member (visited_at<?)
I. data lima tahun
   baris hourly_entry: 712140 | ukuran MB: 17.1
   harian satu bulan: 31 baris, cocok dengan hitungan pembanding, median 0.27 ms, paling lama 0.37 ms
       SEARCH d USING COVERING INDEX sqlite_autoindex_door_1 (branch_id=?)
       SEARCH e USING PRIMARY KEY (door_id=? AND entry_date>? AND entry_date<?)
       USE TEMP B-TREE FOR GROUP BY
   jam tersibuk satu minggu: 1 baris, cocok dengan hitungan pembanding, median 0.04 ms, paling lama 0.26 ms
       SEARCH d USING COVERING INDEX sqlite_autoindex_door_1 (branch_id=?)
       SEARCH e USING PRIMARY KEY (door_id=? AND entry_date>? AND entry_date<?)
       USE TEMP B-TREE FOR GROUP BY
       USE TEMP B-TREE FOR ORDER BY
   integrity_check: ok | foreign_key_check: []
J. mundur dengan data: []
```

Percobaan terpisah dengan mode WAL dan dua anggota pada menit yang sama. Angkanya adalah berapa kali nomor anggota uji terbaca di setiap berkas:

```text
dikosongkan: 2 | kunjungan: 2
sebelum checkpoint: {'.db': 0, '-wal': 6}
sesudah checkpoint: {'.db': 0, '-wal': 0}
```

**Belum diuji:** SQLite versi yang akan dipakai aplikasi, server sesungguhnya, banyak penulis bersamaan, dan pemulihan dari backup. Skema membutuhkan SQLite 3.37 atau lebih baru karena memakai `STRICT`.

**Cara menjalankan:** kedua file memuat transaksinya sendiri. Dengan program `sqlite3`, pakai opsi `-bail` supaya berhenti pada galat pertama.

## Pertanyaan terbuka

| No. | Pertanyaan | Untuk | Yang dipakai sementara |
| --- | --- | --- | --- |
| 1 | Kalau pintu mengirim angka berbeda untuk jam yang sama, apakah itu koreksi yang harus menggantikan angka lama? | Business Analyst | Angka pertama dipertahankan, perbedaannya dilaporkan |
| 2 | Apakah keperluan berupa teks bebas, dan bolehkah disimpan lebih dari 90 hari? Kalau berupa pilihan tetap, isinya mungkin berguna untuk statistik | Product Manager, Security & Privacy Engineer | Ikut dikosongkan. Data yang sudah dikosongkan tidak dapat dikembalikan |
| 3 | Berapa lama backup disimpan, dan bolehkah nomor anggota tertinggal di sana melewati 90 hari? | Security & Privacy Engineer, DevOps/SRE, Pemilik proyek | Usulan paling lama 30 hari, sehingga nomor hilang dari semua salinan paling lambat sekitar hari ke-120 |
| 4 | Apakah pintu mengirim waktu setempat cabang? | Solution Architect | Ya |
| 5 | Apakah "jam tersibuk" berarti jumlah jam yang sama selama seminggu, atau satu jam tertentu pada satu hari? | Product Manager | Jumlah selama seminggu. Skema mendukung keduanya |
| 6 | Apakah anggota boleh mengisi buku tamu dua kali pada menit dan cabang yang sama? | Product Manager | Tidak, dianggap kiriman ganda |

ADR pemilihan SQLite tidak ada di repositori ini; rancangan mengikuti keterangan di dokumen kebutuhan. Seed data belum dibuat sebagai file karena tidak diminta.
