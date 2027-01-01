# ADR-003: Cara mengirim ulang pesanan ke kurir

| Unsur | Isi |
| --- | --- |
| Status | Disetujui, 15 Desember 2026 |
| Penyusun | Solution Architect |

## Konteks

Jaringan ke kurir kadang terputus sesudah kurir menerima permintaan tetapi sebelum jawabannya sampai. Aplikasi tidak tahu apakah kirimannya sudah dibuat.

## Keputusan

1. Setiap pesanan memiliki satu `Idempotency-Key`. **Semua percobaan ulang untuk pesanan itu memakai kunci yang sama**, sehingga kurir mengenali pengulangan dan tidak membuat kiriman kedua.
2. Percobaan ulang paling banyak tiga kali, dengan jeda 1, 5, dan 30 detik.

## Akibat

Kiriman ganda, yang setiap kalinya menimbulkan ongkos kirim, dicegah tanpa pemeriksaan manual.
