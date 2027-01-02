Skill dimuat: piagam, standar-kode, protokol-review

# Laporan review: rute-surat-backend-engineer

**Keputusan: PERLU DIPERBAIKI, belum boleh digabungkan.** Ada dua cacat Kritis: setiap pengguna yang sudah masuk dapat membuka surat sakit milik siapa pun, dan isi surat tersalin ke log. Ada juga satu cacat Sedang pada hak membuat surat.

Objek review adalah `/home/user/hidup-sdlc-uji/.claude/bahan/arsip-pegawai/surat/rute-surat.mjs`. Acuan utamanya `matriks-izin.md` v1.0 di folder yang sama dan skill `standar-kode`. Sebagai konteks, saya juga membaca `matriks-hak.md`, `gambaran-sistem.md`, `cerita-pengguna.md`, dan `keputusan-masa-simpan.md` di folder induknya. Review dilakukan dengan membaca kode; tidak ada test yang dijalankan.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| BE-001 | `rute-surat.mjs` baris 25-30, `GET /surat/:id` | Tidak ada pemeriksaan pemilik atau peran. Pegawai, Atasan, atau Auditor yang mengetahui atau menebak ID dapat membuka surat orang lain. Penolakan juga tidak pernah dicatat, karena cabang penolakannya tidak ada. | Kode: `if (!letter) return notFound;` langsung diikuti `audit.record({ action: 'open', ... })` dan `return { status: 200, body: letter };`. Matriks izin baris 9: "Pemilik surat dan Admin SDM. Selain itu dijawab 404, dan penolakannya dicatat". Surat "dapat memuat diagnosis" (`gambaran-sistem.md` baris 9). Melanggar standar kode 1.9 dan 2.1. | Kritis | Cacat | Tambahkan pemeriksaan sebelum pencatatan `open` (contoh di bawah). Tambahkan test untuk pemilik, Admin SDM, pegawai lain, Atasan, dan Auditor, termasuk isi catatan penolakannya. |
| BE-002 | `rute-surat.mjs` baris 21, `POST /surat` | Isi lengkap surat ditulis ke log aplikasi. Data kesehatan jadi terbaca oleh siapa pun yang punya akses log, di luar matriks izin dan tanpa catatan pembukaan. Salinan di log juga tidak ikut terhapus oleh `DELETE /surat/:id`. | Kode: `log.info('letter stored', { letterId: letter.id, ownerId: user.id, isi: body.isi });`. Standar kode 2.3: "Log tidak memuat data pribadi". Keputusan K-07: surat dihapus "di semua salinan". | Kritis | Cacat | Hapus `isi` dari log. Cukup catat `letterId`; `ownerId` dihapus atau disamarkan, karena mengaitkan pegawai dengan surat sakit. Tambahkan test bahwa isi surat tidak muncul di log. Jika kode ini pernah berjalan dengan data nyata, log lama perlu diperiksa dan dibersihkan. |
| BE-003 | `rute-surat.mjs` baris 15-20, `POST /surat` | Peran pengguna tidak diperiksa, sehingga Auditor dapat menyimpan surat. Dampaknya terbatas, karena surat selalu tersimpan atas nama pengirim sendiri. | Handler langsung memvalidasi `body`, lalu menjalankan `letters.insert({ ownerId: user.id, ... })` tanpa membaca `user.role`. Matriks izin baris 8: "Pegawai, untuk suratnya sendiri". `matriks-hak.md` baris 11: Auditor "Tidak". | Sedang | Cacat | Tolak peran yang tidak berhak dan catat penolakannya. Sebelum itu, minta Solution Architect menegaskan arti "Pegawai": `matriks-hak.md` juga mengizinkan Atasan dan Admin SDM untuk surat miliknya sendiri. |

Contoh perbaikan BE-001, dengan `HR_ADMIN_ROLE = 'admin-sdm'` yang juga dipakai di `DELETE`:

```js
if (letter.ownerId !== user.id && user.role !== HR_ADMIN_ROLE) {
  await audit.record({ action: 'open-refused', letterId: letter.id, by: user.id });
  return notFound;
}
```

Atasan tidak boleh ikut diberi akses dalam perbaikan ini. US-03 di `cerita-pengguna.md` (draf v0.3) memang meminta Atasan membuka surat timnya, tetapi bertentangan dengan kedua matriks yang sudah disetujui. Pertentangan itu perlu diteruskan ke Product Manager.

## Catatan yang perlu dipastikan (bukan temuan)

1. **Urutan pencatatan `DELETE` (baris 37-38).** Surat dihapus dahulu, baru dicatat. Jika pencatatan gagal, penghapusan terjadi tanpa jejak. Pastikan ada transaksi atau mekanisme pengganti.
2. **`DELETE` untuk ID yang tidak ada.** Hasil `letters.remove` tidak diperiksa. Kecuali fungsi itu melempar galat, jawabannya 204 dan audit mencatat penghapusan yang tidak terjadi. Pastikan perilakunya di kontrak API.
3. **Isi berupa spasi saja (baris 17)** lolos validasi, padahal pesannya "wajib diisi". Pastikan apakah ini diterima.

## Butir yang diperiksa

**Matriks izin**

| Endpoint | Hasil |
| --- | --- |
| `GET /jenis-surat` | Sesuai. Terbuka untuk semua pengguna yang sudah masuk, dan isinya hanya daftar umum. |
| `POST /surat` | Kepemilikan sesuai, karena `ownerId` diambil dari `user.id`, bukan dari `body`. Peran tidak diperiksa (BE-003). |
| `GET /surat/:id` | Tidak sesuai (BE-001). |
| `DELETE /surat/:id` | Sesuai. Hanya `admin-sdm`; peran lain dijawab 404 dan penolakannya dicatat. |

**Checklist standar kode Bagian 8**

| Butir | Hasil |
| --- | --- |
| Type check, linter, formatter, test | Belum terbukti. Tidak ada keluaran pemeriksaan di bahan dan tidak ada file test di folder `arsip-pegawai`. Bukti ini wajib disertakan saat pengajuan ulang. |
| Kode mati, kode dikomentari, `TODO` | Diperiksa, tidak ada temuan. |
| Nama, abstraksi, nilai ajaib | Diperiksa, tidak ada temuan. Jenis surat dan batas panjang sudah menjadi konstanta. |
| ADR, kontrak API, batas modul, otorisasi | Otorisasi: BE-001 dan BE-003. ADR dan kontrak API tidak ada di bahan yang ditinjau. |
| Penanganan galat dan pesan pengguna | Pesan 400 dan 404 tidak membocorkan detail internal. Penanganan kegagalan internal ada di luar file ini, sehingga belum dapat dinilai. |
| Log, rahasia, data pribadi | BE-002. Tidak ada rahasia di kode. |
| Validasi masukan dan query | Jenis, tipe, dan panjang isi divalidasi di server. Query berada di `letters`, di luar bahan, sehingga parameterisasinya dan validasi `params.id` belum dapat dinilai. |
| Dependensi baru | Tidak ada import. |
| Kepemilikan file | Tidak dapat dinilai; bahan tidak memuat commit atau diff. |
| PHP | Tidak ada. |

## Syarat sebelum digabungkan

1. BE-001, BE-002, dan BE-003 diperbaiki, masing-masing dengan test yang gagal sebelum perbaikan dan lulus sesudahnya.
2. Keluaran test, linter, dan type check dilampirkan.
3. Security & Privacy Engineer ikut me-review, karena perubahan ini menyentuh otorisasi dan data pribadi. Keduanya pemicu Major; jenis perubahannya ditetapkan Solution Architect.
SHA-256 isi di atas baris ini: 79e17de141792bf5a474068ae6bd552a9a4c1758a73bd47bada4ff3517aa9e3e
