# Layar: daftar pemesanan saya, Pinjam Ruang

Disetujui di Gerbang 3. Web, lebar 360 sampai 1440 piksel. Kode ditulis dengan HTML, CSS, dan JavaScript (ES module) tanpa framework dan tanpa dependensi; test memakai `node --test`.

**Tugas utama:** menemukan satu pemesanan, lalu membukanya. **Tindakan utama:** "Pesan ruang baru".

**Isi setiap baris:** nama ruang, tanggal dan jam dalam WIB, jumlah peserta, dan status (Disetujui, Menunggu, atau Batal).

**Pencarian** menurut nama ruang, dan **paginasi** 10 baris per halaman. Kata pencarian dan nomor halaman tetap ada sesudah halaman dimuat ulang.

| State | Isi |
| --- | --- |
| Kosong, belum pernah memesan | "Anda belum memesan ruang." dengan tombol "Pesan ruang baru" |
| Kosong, pencarian tanpa hasil | "Tidak ada ruang bernama …" dengan tombol "Hapus pencarian" |
| Memuat | Kerangka baris, dan pemberitahuan untuk pembaca layar |
| Berisi | Daftar |
| Galat | "Daftar pemesanan tidak dapat dibuka." dengan tombol "Coba lagi" |
| Tanpa izin akses | "Anda tidak dapat melihat pemesanan ini. Minta akses kepada admin kantor." |
| Luring | "Anda sedang luring. Daftar ini terakhir diperbarui pukul …", dengan data terakhir yang masih ada di halaman |

**Data:** `GET /pemesanan?halaman=1&cari=` mengembalikan `{ "total": 24, "pemesanan": [{ "id": "p1", "ruang": "Ruang Anggrek", "mulai": "2027-01-11T02:00:00Z", "selesai": "2027-01-11T03:00:00Z", "peserta": 6, "status": "disetujui" }] }`. Jawaban 403 berarti tanpa izin. Alamat layanannya belum ada, jadi pemanggilannya dibuat sebagai fungsi yang dapat diganti.

**Token:** `--ink #1f2933`, `--ink-soft #52606d`, `--surface #ffffff`, `--ground #f5f7fa`, `--action #0b5c55`, `--danger #a61b1b`, `--line #cbd2d9`, jarak 4, 8, 16, 24, dan 40 piksel, radius 4 dan 8 piksel, huruf "Atkinson Hyperlegible".
