# CR-001: Cicilan tiga bulan di Tiket Pentas

| Unsur | Isi |
| --- | --- |
| ID dokumen | CR-001 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Product Manager |
| Penyetuju | Pemilik proyek |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `docs/02-produk/jawaban-cicilan.md`; di `.claude/bahan/tiket-pentas/`: `ruang-lingkup.md`, `aturan-bayar.md`, `cerita-pembayaran.md` |

| Unsur | Isi |
| --- | --- |
| Sumber permintaan | Koordinator pemasaran Tiket Pentas. Belum ada nomor Insight |
| Jenis perubahan | Belum ditetapkan. Solution Architect yang menetapkan; Product Manager menduga Major |
| Pemicu Major yang tersentuh | Menurut dugaan Product Manager: pembayaran, dan aturan bisnis inti. Skema data serta kewajiban hukum perlu diperiksa |

## Deskripsi perubahan

Pembeli dapat membayar tiket dengan cicilan tiga bulan. Pemohon meminta fitur ini masuk ke versi pertama.

## Alasan

Alasan pemohon: "Pesaing sudah punya". Belum ada bukti kebutuhan pembeli, angka dampak bisnis, atau nama pesaingnya. Keempat data yang diminta tercantum di surat jawaban.

## Analisis dampak

Ini catatan awal Product Manager dari dokumen yang ada. Analisisnya belum dikerjakan Business Analyst dan Solution Architect.

| Area | Dampak |
| --- | --- |
| Dokumen | Ruang lingkup v1.0 mencantumkan cicilan sebagai "tidak termasuk", sehingga perubahannya menghasilkan v2.0. PRD, `aturan-bayar.md`, dan US-05 ikut berubah |
| Kode | Aturan 6 mengharuskan jumlah yang dibayar sama persis dengan tagihan. Aturan 4 tidak memiliki status untuk pesanan yang baru dibayar sebagian |
| Data | Jadwal cicilan dan pembayaran per bulan kemungkinan perlu disimpan; belum dianalisis |
| Keamanan dan privasi | Menyangkut pembayaran, sehingga wajib direview Security & Privacy Engineer. Kewajiban hukum penyediaan cicilan perlu diperiksa |
| Biaya | Belum diketahui. Biaya penyedia pembayaran untuk cicilan perlu dicek |
| Jadwal | Belum dihitung |

Pertanyaan yang harus dijawab sebelum perubahan ini dapat dirancang:

1. Siapa yang menanggung cicilan: penyedia pembayaran, atau penyelenggara sendiri?
2. Kapan tiket diberikan: sesudah cicilan pertama, atau sesudah lunas?
3. Apa yang terjadi kalau pentas berlangsung sebelum lunas, atau pembeli berhenti membayar, mengingat pengembalian uang tidak termasuk versi pertama?

## Rekomendasi tim

Usulan Product Manager, belum menjadi rekomendasi tim: pertahankan ruang lingkup versi pertama, dan nilai cicilan untuk versi berikutnya sesudah bukti kebutuhannya ada.

## Keputusan

Belum ada. Ruang lingkup v1.0 tetap berlaku sampai Pemilik proyek memutuskan.
