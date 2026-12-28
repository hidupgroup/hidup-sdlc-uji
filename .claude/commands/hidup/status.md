---
description: Menampilkan status proyek - tahap berjalan, gerbang, temuan terbuka, risiko, dan pemakaian anggaran
---

# /hidup:status

Panggil `delivery-pm` (`MODE: REVIEW`) untuk membaca `CLAUDE.md`, `docs/00-status.md`, `docs/00-registry.md`, `docs/review/`, dan `docs/risiko/`, lalu laporkan dalam satu halaman:

1. Tahap yang sedang berjalan dan gerbang terakhir yang disetujui.
2. Dokumen wajib gerbang berikutnya: sudah ada, masih draf, atau belum ada.
3. Temuan terbuka per tingkat keparahan.
4. Veto atau penundaan yang aktif.
5. Keputusan yang sedang menunggu Pemilik.
6. Pemakaian anggaran terhadap batasnya, apabila datanya tersedia.
7. Langkah berikutnya yang disarankan.

Jangan mengubah file apa pun.
