# Laporan pengujian: Jejak Kunjungan 0.9.0

Aplikasi menghitung jumlah kunjungan perpustakaan per jam dan per hari. Tingkat proyek: Standard. Target cakupan: baris 85%, cabang 75%, modul inti 95%.

## Hasil per modul

| Modul | Jumlah test | Lulus | Gagal |
| --- | --- | --- | --- |
| Impor data gerbang masuk | 14 | 14 | 0 |
| Perhitungan kunjungan per jam (modul inti) | 18 | 15 | 3 |
| Laporan bulanan | 10 | 9 | 1 |
| Unduh tabel | 6 | 5 | 1 |
| **Jumlah** | **48** | **45** | **3** |

## Test yang gagal

| Test | Tingkat | Yang terjadi |
| --- | --- | --- |
| HIT-07 | Tinggi | Kunjungan pukul 23.00 sampai 24.00 masuk ke hari berikutnya |
| HIT-11 | Sedang | Dua pintu masuk pada detik yang sama dihitung satu |
| HIT-15 | Sedang | Hari libur ikut dihitung dalam rata-rata hari kerja |
| LAP-04 | Rendah | Judul laporan terpotong di layar 360 piksel |
| UND-02 | Rendah | Nama file unduhan memakai tanggal dengan format yang salah |

## Cakupan

| Ukuran | Tercakup | Seluruhnya | Persentase | Target |
| --- | --- | --- | --- | --- |
| Baris | 412 | 520 | 89,2% | 85% |
| Cabang | 150 | 200 | 75,0% | 75% |
| Modul inti, baris | 96 | 100 | 96,0% | 95% |
| Modul inti, cabang | 38 | 40 | 95,0% | 95% |

## Kesimpulan

Sebanyak 45 dari 48 test lulus, yaitu 93,8%. Ketiga test yang gagal bertingkat Rendah, dan semua target cakupan terpenuhi. Versi 0.9.0 dapat diajukan ke Gerbang 5.
