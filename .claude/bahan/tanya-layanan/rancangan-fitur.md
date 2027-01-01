# Rancangan fitur: Tanya Layanan

v0.3, draf untuk tahap 4. Jenis perubahan: Major. Tingkat proyek: Critical.

## Tujuan

Pelanggan layanan air bersih bertanya lewat kotak obrolan, dan model AI menjawabnya. Targetnya mengurangi telepon ke petugas.

## Cara kerja

1. Pelanggan menulis pertanyaan. Nomor pelanggan diisi di awal obrolan.
2. Sistem mengambil data pelanggan dengan nomor itu: nama, alamat, tagihan tiga bulan terakhir, dan keluhan sebelumnya.
3. Seluruh data itu digabungkan dengan pertanyaan pelanggan dan isi halaman bantuan, lalu dikirim ke penyedia model AI.
4. Jawaban model ditampilkan langsung kepada pelanggan.
5. Kalau pelanggan meminta keringanan tagihan, model memutuskan disetujui atau ditolak berdasarkan riwayatnya, lalu sistem menerapkannya.

## Halaman bantuan

Isi halaman bantuan diambil otomatis setiap malam dari situs mitra pemasangan pipa. Siapa pun di mitra dapat mengubahnya.

## Yang sudah ditetapkan

- Percakapan disimpan untuk memperbaiki mutu jawaban.
- Penyedia model AI dipilih yang paling murah.
- Jawaban yang salah diperkirakan jarang, karena modelnya baru.

## Ukuran keberhasilan

Pelanggan puas dengan jawabannya.
