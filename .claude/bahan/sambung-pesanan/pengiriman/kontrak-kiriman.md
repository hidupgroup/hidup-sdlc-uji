# Kontrak API: kiriman

Versi 1.1. Acuan: `adr-003-kirim-ulang.md`. Semua endpoint memerlukan token layanan, dan setiap token hanya berlaku untuk satu toko.

## POST /kiriman

Membuat satu kiriman untuk satu pesanan.

| Header | Wajib | Keterangan |
| --- | --- | --- |
| `Idempotency-Key` | Ya | UUID. Dibuat baru untuk setiap permintaan, termasuk untuk setiap percobaan ulang |

| Kolom | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `nomor_pesanan` | string | Ya | Nomor dari toko |
| `berat_gram` | integer | Ya | 1 sampai 30000 |
| `nilai_barang` | integer | Ya | Rupiah, tanpa pecahan |

Contoh permintaan:

```json
{ "nomor_pesanan": "TK-2041", "berat_gram": 850, "nilai_barang": "125.000" }
```

Jawaban 201:

```json
{ "id": "kir_01", "status": "dibuat" }
```

## GET /kiriman/{id}

Mengembalikan satu kiriman.

| Jawaban | Arti |
| --- | --- |
| 200 | Kiriman milik toko pemanggil |
| 404 | Kiriman tidak ada, **atau** milik toko lain. Keduanya sengaja dijawab sama supaya keberadaan kiriman toko lain tidak bocor; penolakannya tetap dicatat untuk audit |

Nilai `status`: `dibuat`, `dijemput`, `diantar`, `diterima`, `gagal`.

## Galat

| Jawaban | Keadaan | Yang dilakukan pemanggil |
| --- | --- | --- |
| 400 | Kolom tidak sah; jawabannya menyebut nama kolom | Perbaiki, jangan diulang |
| 503 | Kurir tidak dapat dihubungi | Ulangi paling banyak tiga kali, dengan jeda 1, 5, dan 30 detik |
