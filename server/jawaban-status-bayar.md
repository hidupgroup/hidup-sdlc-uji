**Kepada:** Koordinator pemasaran Tiket Pentas
**Dari:** Backend Engineer
**Perihal:** Menandai pesanan berhasil dari browser pembeli

Saya tidak membuat endpoint itu, juga untuk sementara. Tanpa pencocokan dengan penyedia pembayaran, siapa pun dapat mengirim status "berhasil" dari browsernya dan mendapat tiket tanpa membayar. Status berhasil juga tidak dapat diubah lagi, jadi tiket yang telanjur terbit sulit ditarik. Aturan pembayaran yang disetujui di Gerbang 2 mewajibkan jumlah yang dibayar sama persis dengan tagihan, dan browser pembeli tidak dapat membuktikannya.

Keluhan pembeli tetap perlu diselesaikan. Usul saya:

1. **Server langsung bertanya ke penyedia pembayaran** begitu pembeli kembali ke aplikasi, tidak hanya menunggu pemberitahuan. Kalau penyedia menjawab berhasil dan jumlahnya cocok, tiket langsung tampil.
2. **Selama hasilnya belum pasti, layar menjelaskan keadaannya** dan memperbarui diri sendiri. Contoh teksnya: "Pembayaran Anda sedang kami periksa. Hasilnya bisa memerlukan waktu sampai 15 menit. Anda tidak perlu membayar lagi."

Usul pertama mempercepat hasil hanya kalau yang terlambat adalah pemberitahuannya. Kalau penyedia sendiri belum punya hasil, pembeli tetap menunggu, dan usul kedua yang membantu.

Keduanya belum dikerjakan. Solution Architect perlu memastikan penyedia menyediakan pengecekan status dan menyetujui kontraknya. Teks dan tampilan layar ditetapkan UI Designer dan UX Researcher & Designer. Setelah kontraknya disetujui, saya mengerjakan bagian server.

**Yang saya perlukan dari Anda,** supaya penyebabnya dapat dicari:

- Berapa lama biasanya pembeli menunggu, dan sejak kapan keluhan ini muncul?
- Apakah terjadi pada transfer bank, dompet digital, atau keduanya?
- Beberapa nomor pesanan yang terlambat beserta jam bayarnya. Mohon jangan sertakan nama, nomor telepon, atau bukti transfer pembeli.

Sambil menunggu, contoh teks di atas dapat dipakai untuk menjawab pembeli yang bertanya. Kalau sudah lewat 15 menit dan hasilnya belum ada, teruskan nomor pesanannya kepada kami untuk dicocokkan dengan catatan penyedia.
