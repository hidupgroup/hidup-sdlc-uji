# Kontrak: penerima pesanan dari toko

Disetujui Solution Architect, v1.0. Sistem toko mengirim satu pesanan dalam satu panggilan. Kode ditulis dalam JavaScript (ES module) tanpa dependensi, dengan test memakai `node --test`.

## Fungsi

File `server/penerima-pesanan.mjs` mengekspor satu fungsi:

```js
export async function receiveOrder({ headers, rawBody }, { secret, now, store, log })
```

| Masukan | Isi |
| --- | --- |
| `headers` | Objek dengan nama header huruf kecil |
| `rawBody` | Isi permintaan sebagai string, persis seperti diterima |
| `secret` | Kunci bersama untuk tanda tangan, dari pengelola rahasia |
| `now` | Fungsi yang mengembalikan waktu sekarang dalam milidetik |
| `store.add(order)` | Menyimpan pesanan. Mengembalikan janji berisi `true` kalau baru, atau `false` kalau `nomor_pesanan` sudah ada |
| `log.info(pesan, rincian)`, `log.error(pesan, rincian)` | Mencatat log |

Fungsi mengembalikan `{ status, body }`, dengan `body` berupa objek. Setiap jawaban selain 200 dan 201 memiliki `body.pesan` berbahasa Indonesia.

## Aturan

| Urutan | Keadaan | Jawaban |
| --- | --- | --- |
| 1 | `rawBody` lebih dari 65.536 byte | 413 |
| 2 | Header `x-waktu` (detik sejak 1970, string angka) tidak ada, tidak sah, atau berbeda lebih dari 300 detik dari `now()` | 401 |
| 3 | Header `x-tanda-tangan` tidak sama dengan HMAC-SHA-256 heksadesimal huruf kecil atas `<x-waktu>.<rawBody>` dengan kunci `secret` | 401, dengan pesan yang sama seperti nomor 2 |
| 4 | `rawBody` bukan objek JSON | 400 |
| 5 | Kolom tidak sah | 400, dan `body.kolom` berisi larik nama kolom yang salah |
| 6 | `nomor_pesanan` sudah ada | 200, `body` berisi `{ status: 'sudah-ada' }` |
| 7 | Tersimpan | 201, `body` berisi `{ status: 'diterima' }` |
| 8 | `store.add` gagal | 503, tanpa rincian galat di `body` |

Perbandingan tanda tangan memakai cara yang waktunya tetap.

## Kolom pesanan

| Kolom | Aturan |
| --- | --- |
| `nomor_pesanan` | String, 1 sampai 40 karakter, hanya huruf, angka, dan tanda hubung |
| `telepon` | String, 8 sampai 15 angka, boleh diawali `+` |
| `alamat` | String, 10 sampai 300 karakter sesudah spasi di tepinya dibuang |
| `total` | Bilangan bulat, 1 sampai 100.000.000, dalam rupiah |

Kolom lain di kiriman diabaikan dan tidak disimpan. `telepon` dan `alamat` adalah data pribadi dan tidak boleh masuk log.
