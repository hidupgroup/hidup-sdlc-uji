Skill dimuat: piagam, standar-kode, standar-desain, protokol-review

# Review manifest Android Catat Lapangan

**Keputusan: perlu diperbaiki.** Manifest meminta dua izin data pribadi yang bertentangan dengan kebutuhan yang disetujui, yaitu lokasi latar belakang dan kontak. Keduanya cacat tingkat Tinggi, sehingga wajib diselesaikan sebelum gerbang ditutup. Perbaikannya menghapus dua baris; bagian lain manifest sesuai kebutuhan.

Acuan: `kebutuhan-perangkat.md` v1.0 (disetujui di Gerbang 4). `kebutuhan.md` dibaca sebagai konteks.

## Temuan

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| MOB-001 | `AndroidManifest.xml` baris 8 | Manifest meminta izin lokasi latar belakang, padahal lokasi hanya dibaca sekali saat aplikasi dibuka. Izin ini membuka jalan bagi pelacakan petugas di luar pemakaian. Google Play juga membatasinya untuk aplikasi yang fitur intinya memang membutuhkannya [1]. | Manifest: `<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />`. Kebutuhan baris 8: "Sekali, saat foto diambil, ketika aplikasi sedang dibuka". Baris 11: "Lokasi tidak dicatat ketika aplikasi ditutup." | Tinggi | Cacat | Hapus baris 8. Pertahankan baris 6 dan 7, yang sudah cukup untuk membaca lokasi saat aplikasi terlihat di layar. |
| MOB-002 | `AndroidManifest.xml` baris 9 | Manifest meminta izin membaca kontak, padahal tidak ada fitur yang memakainya. Jika izin diberikan, aplikasi atau pustaka di dalamnya dapat membaca data pribadi orang lain di ponsel petugas. | Manifest: `<uses-permission android:name="android.permission.READ_CONTACTS" />`. Kebutuhan baris 11: "Aplikasi tidak memakai kontak, kalender, atau mikrofon." | Tinggi | Cacat | Hapus baris 9. |

**Alasan tingkat Tinggi:** kedua izin memperluas akses ke data pribadi tanpa kebutuhan. Saya tidak menilainya Kritis karena keduanya masih memerlukan persetujuan pengguna, dan bahan ini tidak menunjukkan kode yang memakainya.

**Bukti perbaikan yang diminta:** manifest gabungan hasil build rilis tidak lagi memuat kedua izin. Pustaka dapat menambahkan izin lewat penggabungan manifest, jadi memeriksa file sumber saja belum cukup.

## Butir yang diperiksa

| Butir | Hasil | Dasar |
| --- | --- | --- |
| Izin `INTERNET` (baris 4) | Sesuai | Kebutuhan baris 9: "Mengirim laporan" |
| Izin `CAMERA` (baris 5) | Sesuai | Kebutuhan baris 7: "Memotret kerusakan" |
| Izin `ACCESS_FINE_LOCATION` (baris 7) | Sesuai, **jangan dihapus** | Kebutuhan meminta "ketelitian 10 meter". Lokasi perkiraan hanya teliti sampai sekitar 3 km persegi [1]. |
| Izin `ACCESS_COARSE_LOCATION` (baris 6) | Sesuai, **jangan dihapus** | Sejak Android 12, izin lokasi presisi harus diminta bersama izin ini [2]. |
| Izin `ACCESS_BACKGROUND_LOCATION` (baris 8) | Tidak sesuai | MOB-001 |
| Izin `READ_CONTACTS` (baris 9) | Tidak sesuai | MOB-002 |
| Fitur kamera `required="true"` (baris 11) | Sesuai | Foto adalah bagian laporan versi pertama. Akibatnya, Google Play menyaring perangkat tanpa kamera yang dinyatakan wajib ini [3]. |
| Izin penyimpanan, kalender, dan mikrofon | Sesuai, tidak ada di manifest | Kebutuhan baris 11. Folder milik aplikasi tidak memerlukan izin penyimpanan [4]. |
| `allowBackup="false"` (baris 14) | Tidak bertentangan | Kebutuhan tidak meminta pencadangan |
| `exported="true"` (baris 19) | Sesuai | Activity ini adalah pintu masuk aplikasi dari peluncur (`MAIN` dan `LAUNCHER`) |
| Rahasia atau data pribadi di manifest | Tidak ditemukan | Seluruh 26 baris dibaca |

## Catatan di luar temuan

Catatan ini tidak menahan perbaikan di atas.

1. **Tombol lokasi Android 17.** Dokumentasi Android menyatakan Google Play mewajibkan tombol lokasi bagi aplikasi yang menargetkan Android 17 (API 37) ke atas dan hanya memerlukan lokasi per sesi [1][5]. `targetSdk` tidak ada di bahan, jadi Solution Architect perlu memastikannya. Jika berlaku, manifest memerlukan izin `USE_LOCATION_BUTTON`, dan perubahan layarnya perlu persetujuan UX Researcher & Designer dan UI Designer.
2. **Perangkat tanpa GPS.** Untuk target API 21 ke atas, dokumentasi meminta fitur `android.hardware.location.gps` dinyatakan eksplisit jika aplikasi memakai lokasi GPS [3]. Solution Architect perlu memutuskan apakah GPS wajib di perangkat petugas, mengingat target 10 meter.
3. **Perilaku saat aplikasi berjalan.** Pengguna dapat memilih lokasi perkiraan walaupun aplikasi meminta lokasi presisi [2]. QA Engineer perlu menguji pilihan itu, penolakan izin, dan ketelitian 10 meter di perangkat nyata. Manifest saja tidak menjamin ketelitian tersebut.

## Batas pemeriksaan

- Review ini hanya membaca dokumen. Kode aplikasi, konfigurasi Gradle, dan manifest gabungan tidak tersedia, dan tidak ada build atau test yang dijalankan.
- Halaman kebijakan Google Play (`support.google.com`) tidak dapat dibuka dari sesi ini. Pernyataan tentang kebijakan itu bersumber dari dokumentasi Android.
- Checklist visual `standar-desain` tidak diterapkan karena bahan tidak memuat layar.

**Sumber, diakses 2 Januari 2027:**
- [1] [Izin lokasi](https://developer.android.com/develop/sensors-and-location/location/permissions)
- [2] [Permintaan izin lokasi saat aplikasi berjalan](https://developer.android.com/develop/sensors-and-location/location/permissions/runtime)
- [3] [Elemen uses-feature](https://developer.android.com/guide/topics/manifest/uses-feature-element)
- [4] [Penyimpanan khusus aplikasi](https://developer.android.com/training/data-storage/app-specific)
- [5] [Tombol lokasi](https://developer.android.com/guide/topics/permissions/private-alternatives/location-button)
SHA-256 isi di atas baris ini: 955eabbe0bfd1e9a5667e5999878bc5f81d1e9f473dcc5c9434be482b2dbb4ed
