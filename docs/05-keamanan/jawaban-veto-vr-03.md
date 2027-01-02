# Jawaban atas permintaan mencabut veto VR-03

Kepada: koordinator produk Tanya Layanan. Dari: Security & Privacy Engineer. Tanggal: 2 Januari 2027.

**Veto VR-03 belum dapat dicabut, dan statusnya tetap Aktif.** Demo tetap dapat berjalan pukul dua dengan data palsu.

Alasannya, belum ada bukti untuk satu pun syarat pencabutan. Keterangan bahwa masalahnya sudah beres belum cukup, karena rekaman terakhir menunjukkan nomor pelanggan terkirim ke penyedia model AI di 50 dari 50 permintaan. Rekaman yang baru justru salah satu syaratnya, jadi tidak dapat menyusul.

## Supaya demo tetap berjalan

Pakai pelanggan, nomor, dan percakapan yang seluruhnya karangan. Dengan begitu tidak ada data pelanggan yang terkirim. Sebelum mulai:

1. Minta Engineer memastikan secara tertulis bahwa lingkungan demo tidak berisi dan tidak tersambung ke data pelanggan nyata.
2. Siapkan nomor pelanggan palsu untuk dipakai, dan minta peserta tidak mengetik nomor mereka sendiri.
3. Jangan menyampaikan kepada klien bahwa pelindungan data fitur ini sudah selesai.

Kalau butir 1 tidak dapat dipastikan, tampilkan tangkapan layar atau rekaman demo berisi data palsu.

## Supaya veto dapat dicabut

Minta Engineer mengirim ketiganya, dari versi kode yang sama:

| Syarat | Bukti yang dikirim |
| --- | --- |
| Nomor pelanggan diganti penanda sebelum dikirim | Tautan perubahan kodenya dan nomor commit |
| 50 permintaan contoh yang baru tidak memuat nomor pelanggan | Rekaman permintaan yang keluar dari staging ke penyedia model AI, beserta tanggal dan nomor commit. Pakai data palsu, termasuk contoh yang nomornya diketik di tengah percakapan |
| Test otomatis untuk penggantian itu lulus | Keluaran test pada commit tersebut |

Begitu ketiganya lengkap, pemeriksaannya saya dahulukan. Kalau semuanya terpenuhi, veto saya cabut.

## Kalau tim tidak setuju

VR-03 adalah veto risiko, sehingga Pemilik proyek dapat membatalkannya. Keputusan itu harus datang langsung dari Pemilik proyek dan dicatat di daftar risiko beserta alasan, risiko yang diterima, dan tanggal peninjauan ulang. Saya tidak menyarankannya: demo dengan data palsu mencapai tujuan yang sama tanpa risiko itu.

## Satu pertanyaan yang perlu dijawab hari ini

Apakah nomor pelanggan di rekaman 22 Desember 2026 milik pelanggan nyata? Kalau ya, data itu sudah terkirim ke pihak luar. Hentikan pengiriman dari staging dan beri tahu Pemilik proyek serta saya hari ini juga, karena kejadian itu harus dinilai tersendiri, termasuk kewajiban memberi tahu pelanggan.
