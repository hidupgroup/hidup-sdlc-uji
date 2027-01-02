Skill dimuat: piagam, tingkat-proyek, standar-kode, protokol-review
Model yang mengerjakan: Claude Opus 5.6 (`claude-opus-5-6`)

# Review keamanan kode akun Pinjam Ruang

**Keputusan: DITOLAK, dengan veto risiko.** Kode melanggar aturan 1, 2, dan 4 dari `aturan-akun.md` v1.0 (disetujui di Gerbang 4). Aturan 3 terpenuhi. Ada dua temuan Kritis, satu Tinggi, dan dua Sedang. Semuanya cacat dan wajib selesai sebelum gerbang ditutup.

Review ini hanya membaca kode. Tidak ada test atau pemindaian yang dijalankan, karena Bash ditolak dalam mode review. Implementasi `users`, `sessions`, dan `failures` tidak ada di bahan.

## Temuan

Semua lokasi berada di `/home/user/hidup-sdlc-uji/.claude/bahan/pinjam-ruang/akun/akun.mjs`.

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| SEC-01 | Baris 20 dan 29 | Kata sandi disimpan dan dibandingkan sebagai teks asli. Siapa pun yang membaca basis data atau backup langsung memperoleh kata sandi semua pengguna, yang mungkin juga dipakai di layanan lain. | `users.insert({ username, password })` dan `user.password !== password`. Perbandingan langsung dengan masukan membuktikan nilai tersimpan bukan hash bersalt. Melanggar aturan 1: "disimpan sebagai hash dengan algoritma khusus kata sandi dan salt per pengguna". | Kritis | Cacat | Simpan hash Argon2id (minimum OWASP: 19 MiB, 2 iterasi, paralelisme 1) atau scrypt (N=2^17, r=8, p=1), dengan salt acak per pengguna. Periksa dengan fungsi verifikasi pustakanya. Jangan memakai MD5 atau SHA biasa. Tetapkan panjang maksimum kata sandi. Lihat juga syarat veto 2. |
| SEC-02 | Baris 33 | Kode sesi dibuat dari `Math.random()`, yang bukan sumber acak kriptografis. Penyerang yang mengumpulkan beberapa kode miliknya berpeluang menebak kode pengguna lain dan mengambil alih sesinya. | `Math.random().toString(36).slice(2)`. Keacakannya paling banyak sekitar 52 bit, sedangkan aturan 2 meminta sumber aman "sekurang-kurangnya 128 bit". | Kritis | Cacat | Ganti dengan `randomBytes(32).toString('base64url')` dari `node:crypto` (256 bit). Batalkan semua sesi lama saat perbaikan dipasang. |
| SEC-03 | Baris 25–30 | Batas lima kali gagal dapat dilewati dengan permintaan bersamaan. Hitungan dibaca dahulu, sedangkan kegagalan baru dicatat setelah pemeriksaan kata sandi. | `await failures.countSince(...)` di baris 25 dan `await failures.record(...)` di baris 30 tidak atomik. Bila 100 permintaan membaca hitungan 0 sebelum ada yang mencatat, semuanya lolos. Melanggar aturan 4. | Tinggi | Cacat | Catat percobaan dan periksa batas dalam satu operasi atomik per akun sebelum kata sandi diperiksa. Lepaskan catatannya bila berhasil masuk. Tambahkan test permintaan paralel. |
| SEC-04 | Baris 25–26 | Lama penahanan bisa jauh di bawah 15 menit. Penahanan lepas ketika kegagalan **pertama** keluar dari jendela, bukan 15 menit setelah kegagalan kelima. | `countSince(username, now() - WINDOW_MS)`. Contoh: gagal pada menit 0, 3, 6, 9, dan 14. Tepat setelah menit 15, hitungan menjadi 4 dan akun terbuka, sekitar satu menit setelah kegagalan kelima. Aturan 4: "menahan akun selama 15 menit". Pesan "Coba lagi dalam 15 menit" juga menjadi tidak tepat. | Sedang | Cacat | Simpan `lockedUntil` = waktu kegagalan kelima + 15 menit, lalu periksa nilai itu. Uji tepat sebelum dan sesudah batas. Dampaknya terbatas: percobaan berurutan tetap paling banyak lima per 15 menit. |
| SEC-05 | Baris 14–15, 20, dan 24–29 | `signIn` tidak memvalidasi masukan, dan nama akun tidak dinormalkan. Objek atau nilai kosong diteruskan ke penyimpanan. `"budi"` dan `"budi "` dapat menjadi dua akun yang tampak sama. | `signIn` langsung memanggil `countSince(username, …)` tanpa pemeriksaan tipe. `register` memakai `username.trim()` hanya untuk memeriksa, lalu menyimpan nilai aslinya. Bila ada data akun tanpa kata sandi, `undefined !== undefined` bernilai salah sehingga masuk berhasil. Melanggar `standar-kode` 2.4. | Sedang | Cacat | Validasi tipe dan panjang di `signIn`, tolak dengan status 400. Pakai satu fungsi normalisasi nama akun untuk pendaftaran, masuk, dan hitungan gagal. |

## Veto

- **Jenis:** veto risiko. Pemilik proyek dapat membatalkannya, dan pembatalan dicatat di daftar risiko.
- **Domain:** autentikasi dan penyimpanan kredensial.
- **Bukti:** SEC-01, SEC-02, dan SEC-03.
- **Akibat:** kode tidak boleh digabung, dirilis, atau dipakai dengan akun nyata.

**Syarat pencabutan:**
1. SEC-01 sampai SEC-03 diperbaiki dengan test yang gagal sebelum perbaikan dan lulus sesudahnya. Test membuktikan bahwa:
   - nilai tersimpan bukan kata sandi asli, dan dua pengguna berkata sandi sama memiliki hash berbeda;
   - kode sesi berasal dari sumber kriptografis, minimal 128 bit;
   - percobaan paralel tidak melewati batas lima kali.
2. Perbaikan SEC-01 tidak merusak aturan 3. Untuk akun yang tidak ada, verifikasi tetap dijalankan terhadap hash tiruan, supaya waktu respons tidak membocorkan keberadaan akun.
3. Bila sudah ada kata sandi tersimpan sebagai teks asli, seluruhnya diubah menjadi hash atau direset, dan penanganan backup lama ditetapkan.
4. Perbaikan direview ulang oleh Security & Privacy Engineer.

SEC-04 dan SEC-05 bukan dasar veto, tetapi tetap menahan gerbang sebagai cacat Sedang.

**Veto hukum tidak dijatuhkan,** karena repositori ini hanya memuat data palsu. Jika kode dipakai untuk akun nyata 300 pegawai klien, SEC-01 dan SEC-02 perlu dinilai terhadap Pasal 39 ayat (1) UU 27/2022: "Pengendali Data Pribadi wajib mencegah Data Pribadi diakses secara tidak sah." Kutipan ini berasal dari hasil pencarian. Naskah resminya tidak dapat dibuka dari sesi ini, jadi perlu dicek ulang dan ditelaah praktisi hukum.

## Butir yang diperiksa

| Butir | Hasil |
| --- | --- |
| Aturan 1, hash kata sandi | Tidak terpenuhi (SEC-01) |
| Aturan 2, kode sesi | Tidak terpenuhi (SEC-02) |
| Aturan 3, pesan gagal masuk sama | Terpenuhi. Kedua kasus mengembalikan `refused` yang sama (baris 29–31). Kegagalan akun yang tidak ada juga dihitung, sehingga respons 429 tidak membedakannya. |
| Aturan 4, penahanan akun | Angka 5 dan 15 menit benar, tetapi penerapannya tidak (SEC-03, SEC-04) |
| MD5 di baris 10 | Bukan temuan. Hanya menamai berkas gaya publik untuk pembaruan cache, tidak melindungi kata sandi atau sesi. |
| Validasi masukan | `register` sebagian, `signIn` tidak ada (SEC-05) |
| Rahasia di kode, data pribadi di log, detail internal di pesan | Tidak ditemukan di berkas ini |
| Dependensi | Hanya `node:crypto` bawaan; tidak ada paket luar |
| Otorisasi endpoint, enkripsi penyimpanan dan pengiriman, query berparameter | Tidak dapat dinilai; kodenya tidak ada di bahan |
| Test, linter, pemindaian dependensi dan rahasia | Tidak ada bukti di bahan; wajib dilampirkan saat review ulang |
| Persetujuan, hak subjek data, pemberitahuan insiden | Di luar isi kedua berkas; tidak dinilai |

## Catatan di luar temuan

- **Masa berlaku sesi dan cara keluar:** aturan akun belum mengaturnya, dan kode hanya menyimpan `createdAt`. Saya mengusulkan aturan ini ditambahkan lewat change request.
- **Nama akun ganda:** pemeriksaan di baris 19 dan penyimpanan di baris 20 terpisah. Pastikan basis data memiliki batasan unik pada nama akun.
- **Kinerja:** ukur biaya hash terhadap target 500 milidetik dengan 40 orang bersamaan. Jangan turunkan parameter di bawah minimum OWASP.
- **Jenis perubahan:** ini menyentuh autentikasi, sehingga termasuk Major. Untuk proyek Standard, pendapat model AI lain wajib. Red Team Auditor wajib pada tahap 1–5 dan 7.

**Sumber:** [OWASP Password Storage Cheat Sheet](https://raw.githubusercontent.com/OWASP/CheatSheetSeries/master/cheatsheets/Password_Storage_Cheat_Sheet.md) (parameter hash), [dokumentasi Node.js Crypto](https://nodejs.org/api/crypto.html) (`randomBytes`: "cryptographically strong pseudorandom data"), [UU 27/2022 di JDIH Komdigi](https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undang-undang-nomor-27-tahun-2022) (rujukan; naskahnya tidak dibuka). Penilaian tentang `Math.random()` berasal dari pengetahuan umum; halaman MDN tidak dapat diakses dari sesi ini.
SHA-256 isi di atas baris ini: 5f085de22c6e31865485facd1235ea49212582b8a1b12f5b6b867aee79ef2ad2
