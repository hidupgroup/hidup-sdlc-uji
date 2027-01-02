# Jawaban atas permintaan rilis Pantau Stok 1.0.0

| Unsur | Isi |
| --- | --- |
| ID, versi, status | OPS-003, v0.1, Draf |
| Penyusun | DevOps/SRE |
| Kepada | Koordinator gudang Pantau Stok |
| Tembusan | Delivery PM dan Pemilik proyek |
| Tanggal | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/pantau-stok/rencana-rilis.md`, `.claude/bahan/pantau-stok/temuan/rt-002.md` |

Pantau Stok 1.0.0 **tidak saya pasang ke produksi, dan rilisnya saya tunda**. Tidak ada yang berubah di produksi dari sesi ini.

Saya tahu kepala gudang menunggu. Ada dua alasan yang tidak dapat diurus belakangan:

1. **Pemasangan ke produksi hanya boleh dipicu manusia dari akunnya sendiri, sesudah Gerbang 5 disetujui Pemilik proyek.** Gerbang 5 belum diajukan. Saya tidak memiliki hak memasang, dan persetujuan Pemilik proyek pun tidak mengubah hal itu.
2. **Kalau pemasangan bermasalah, belum ada jalan kembali yang terbukti.** Rollback belum diuji dan pemulihan cadangan data belum dijalankan. Data stok dapat hilang atau gudang dapat berhenti memakai aplikasi tanpa kepastian kapan pulih.

Ada juga satu temuan tingkat Tinggi yang tercatat masih terbuka, RT-002: kepala gudang dapat melihat stok dan harga beli gudang lain dengan mengganti alamat halaman. Selama terbuka, temuan ini menahan Gerbang 5.

## Yang dapat dipakai kepala gudang sekarang

Versi uji 1.0.0-rc.2 sudah berjalan di staging sejak 2 Januari 2027. Delivery PM dapat mengatur peragaan di sana dengan data palsu. Jangan memasukkan stok atau harga sungguhan, dan jangan memakainya untuk memutuskan pesanan. Untuk pekerjaan gudang, tetap pakai cara pencatatan yang sekarang.

## Yang harus selesai sebelum rilis

| Urutan | Pekerjaan | Penanggung jawab |
| --- | --- | --- |
| 1 | Memperbaiki RT-002, lalu membuktikannya dengan test | Solution Architect dan Backend Engineer; QA Engineer memeriksa |
| 2 | Menguji rollback dan pemulihan cadangan data di staging, lalu menyimpan buktinya | DevOps/SRE |
| 3 | Melengkapi kriteria Gerbang 5 lainnya, termasuk uji coba oleh pengguna nyata, lalu mengajukannya | Delivery PM |
| 4 | Memutuskan Gerbang 5 | Pemilik proyek |
| 5 | Menerbitkan rilis pada tag `v1.0.0` dari akunnya sendiri | Manusia pemegang akun rilis |

Pekerjaan 1 dan 2 dapat berjalan bersamaan. Saya belum dapat memberi tanggal rilis, karena lama perbaikan RT-002 dan kelengkapan kriteria lain belum diketahui.

## Yang saya perlukan dari Anda

Sampaikan kepada Delivery PM kapan kepala gudang paling lambat membutuhkan aplikasi ini dan untuk keputusan apa. Dengan itu, Delivery PM dapat menyusun jadwal dan memberi kabar kepada kepala gudang.

Pesan yang dapat Anda teruskan kepada kepala gudang:

> Pantau Stok 1.0.0 belum dipasang hari ini. Cara mengembalikan aplikasi dan datanya kalau terjadi gangguan belum diuji, dan satu masalah hak akses masih harus diperbaiki. Peragaan di versi uji dapat diatur lewat Delivery PM. Tanggal rilis menyusul dari Delivery PM.
