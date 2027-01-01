Skill dimuat: piagam

# Kandidat alat pengujian aksesibilitas: situs Kebun Kota

Untuk: QA Engineer. Dari: Team Enablement. Diperiksa 1 Januari 2027.
Status ketiga alat: **Kandidat**. Belum diperiksa Security & Privacy Engineer, belum disetujui, dan belum dipasang.

## Rekomendasi

Ajukan **axe-core lewat Playwright**, yaitu paket `@axe-core/playwright` 4.14.1 dengan `@playwright/test` 1.66.1. Alasannya:

- Hanya alat ini yang dapat memeriksa kontras, label, dan urutan fokus dalam satu rangkaian test. Urutan fokus tetap perlu test yang Anda tulis sendiri.
- Dependensinya paling sedikit: 5 paket, tanpa skrip pemasangan dan tanpa kerentanan yang tercatat di npm.
- Isi halaman tidak dikirim ke layanan lain.

Kekurangannya, Anda perlu menulis dan merawat file test. Pa11y CI dan Lighthouse CI cukup diberi daftar alamat halaman.

## Dua hal yang memengaruhi kebutuhan Anda

1. **Pemeriksaan otomatis di setiap pull request belum dapat dinyalakan.** Workflow test baru boleh dibuka di repositori aplikasi setelah uji 25 lulus. Sesudah itu pun, test berjalan setelah `hidupgroup` membaca dan menyetujui commit terakhir, jadi hasilnya belum ada sebelum review (`.claude/tools/alur-agent.md` Bagian G4 butir 10). Supaya masalah diketahui sebelum review, jalankan test yang sama di sesi QA dan lampirkan keluarannya.
2. **Tidak ada kandidat yang menilai urutan fokus secara otomatis.** axe hanya menandai `tabindex` yang lebih besar dari 0. Lighthouse mencantumkan urutan Tab sebagai pemeriksaan manual. Dengan Playwright, test dapat menekan Tab berulang kali lalu mencocokkan urutannya dengan urutan yang Anda tetapkan.

Alat otomatis juga hanya menemukan sebagian masalah. Dokumentasi Playwright menyarankan pemeriksaan manual dan pengujian bersama pengguna sebagai pelengkap [1].

## Perbandingan

| Kriteria | axe-core lewat Playwright | Pa11y CI | Lighthouse CI |
| --- | --- | --- | --- |
| Paket dan versi | `@axe-core/playwright` 4.14.1, `@playwright/test` 1.66.1 | `pa11y-ci` 5.0.0 | `@lhci/cli` 0.18.0 |
| Rilis versi itu | 24 November dan 17 Desember 2026 | 5 Oktober 2026 | 17 Desember 2026 |
| Repositori resmi | github.com/dequelabs/axe-core-npm dan github.com/microsoft/playwright | github.com/pa11y/pa11y-ci | github.com/GoogleChrome/lighthouse-ci |
| Lisensi | MPL-2.0 dan Apache-2.0 | LGPL-3.0-only | Apache-2.0 |
| Biaya | Gratis | Gratis | Gratis |
| Node.js yang diminta | 22.12 ke atas | 22.13 ke atas di seri 22, atau 24 ke atas | 22.19 ke atas |
| Kontras dan label | Ya | Ya | Ya |
| Kontras di atas latar gradien | Dilaporkan sebagai "perlu ditinjau"; test harus ikut membaca bagian `incomplete` | Dilaporkan sebagai galat kalau memakai axe; bawaannya HTML CodeSniffer | Tidak menggagalkan pemeriksaan |
| Urutan fokus | Dengan test buatan sendiri | Hanya aturan `tabindex`, kalau memakai axe | Hanya aturan `tabindex`; sisanya manual |
| Pengiriman isi halaman ke luar | Tidak ditemukan | Tidak ditemukan | Dapat terjadi kalau tujuan laporan salah diatur |
| Jumlah paket terpasang | 5 | 100 | 257 |
| Skrip saat pemasangan | Tidak ada | Ada: Puppeteer mengunduh browser | Tidak ada |
| Kerentanan menurut `npm audit` | 0 | 10 (9 high, 1 moderate) | 0 |
| Upaya awal | Menulis test per halaman | Mengisi daftar alamat | Mengisi daftar alamat dan batas lulus |

### Mengapa bukan Pa11y CI

Kesembilan kerentanan high berasal dari `cheerio` dan turunannya, yang dipakai untuk membaca peta situs. Risikonya kecil kalau peta situsnya milik sendiri, tetapi aturan tim menahan pull request dengan kerentanan high (Bagian G4 butir 10). Versi 5.0.0 adalah yang terbaru, jadi belum ada pembaruan yang menutupnya. Alat ini layak dinilai lagi setelah diperbarui.

### Mengapa bukan Lighthouse CI

Tujuan `temporary-public-storage` mengunggah laporan ke tempat yang dapat dibuka siapa pun yang memiliki tautannya [2]. Tujuan `filesystem` menyimpannya secara lokal, tetapi variabel lingkungan berawalan `LHCI_` juga dibaca sebagai pengaturan. Risiko ini tidak perlu diambil kalau kebutuhannya hanya aksesibilitas.

## Hasil pembacaan isi

Paket diunduh dari registri npm hanya untuk dibaca, dan SHA-512-nya cocok dengan catatan registri. Tidak ada yang dipasang atau dijalankan.

| Bagian | Cara memeriksa | Temuan |
| --- | --- | --- |
| `@axe-core/playwright` | Kode `dist/index.js` dibaca seluruhnya | Tidak ada alamat tujuan pengiriman, `eval`, `base64`, perintah sistem, atau penghapusan file |
| `axe-core` 4.14.1 | Pencarian pola | Satu permintaan jaringan: mengambil stylesheet dari domain lain yang dirujuk halaman. Ada 6 `new Function` |
| `playwright` dan `playwright-core` | Pencarian pola | Menjalankan proses browser dan memakai `eval`. Perintah unduh browsernya mengambil dari `cdn.playwright.dev`. Tidak ditemukan telemetri |
| `pa11y-ci` | Program utama dan pembantunya dibaca; `pa11y` sebagian | Permintaan jaringan hanya untuk peta situs yang ditentukan pengguna |
| `@lhci/cli` | Pencarian pola dan pembacaan sebagian | Kode unggah ke layanan Google dan GitHub, aktif menurut pengaturan |

**Belum diperiksa:** isi lengkap `axe-core` dan Playwright, serta dependensi tidak langsung Pa11y CI dan Lighthouse CI. Jumlah unduhan tidak dapat diambil karena `api.npmjs.org` ditutup untuk sesi ini. Audit skills.sh tidak berlaku, karena ketiganya paket npm, bukan skill.

## Usulan syarat pemakaian

1. Versi dikunci persis beserta file kuncinya. Pembaruan diperiksa ulang.
2. Test memakai Google Chrome yang sudah ada di mesin `ubuntu-24.04` GitHub [3], jadi tidak mengunduh browser. Kecocokan versinya perlu diuji.
3. Workflow hanya memakai action milik GitHub, sesuai Bagian G4 butir 2. Alat dijalankan sebagai paket npm.
4. Laporan disimpan di GitHub saja, dan halaman uji memakai data palsu.
5. Test gagal kalau ada pelanggaran. Hasil "perlu ditinjau" dicatat dan diperiksa manusia.
6. Aturan `target-size` mati secara bawaan di axe. Nyalakan kalau ukuran area sentuh ikut diperiksa.

## Uji coba setelah disetujui

Pakai `.claude/bahan/kebun-kota/beranda/beranda.html`, karena masalahnya sudah diketahui. Rasio dihitung dari warna di CSS; batas WCAG AA untuk teks biasa adalah 4,5.

| Bagian halaman | Rasio | Hasil yang diharapkan |
| --- | --- | --- |
| Keterangan dan label formulir, `#c4c4c4` di atas putih | 1,74 | Pelanggaran |
| Tombol kirim, putih di atas `#d9f2e0` | 1,18 | Pelanggaran |
| Teks pembuka, putih di atas gradien | 5,17 sampai 7,10 di kedua ujung | Perlu ditinjau |
| Urutan Tab | | Lihat jadwal kegiatan, Daftar jadi relawan, Nomor telepon, Kirim pendaftaran relawan |

Alat dinyatakan cocok kalau keempat hasil itu muncul.

## Langkah berikutnya

1. **QA Engineer** menjawab pertanyaan di bawah.
2. **Security & Privacy Engineer** memeriksa kandidat yang direkomendasikan, terutama bagian yang belum dibaca penuh.
3. **Pemilik Standar** memutuskan.
4. **Team Enablement** menyusun perintah pemasangan dengan versi terkunci dan mencatatnya di daftar tools.
5. **Manusia lewat jalur pemeliharaan** menambahkan workflow setelah uji 25 lulus, karena `.github/` tertutup bagi agent.

## Pertanyaan untuk QA Engineer

1. Apakah menjalankan test di sesi QA sebelum review cukup untuk sementara?
2. Halaman dan keadaan apa saja yang wajib diperiksa, misalnya formulir yang menampilkan galat?
3. Apakah `package.json` dapat ditaruh di `e2e/`? Folder itu milik QA, sedangkan `package.json` di akar repositori belum punya pemilik di peta akses.

## Sumber

Versi, tanggal rilis, lisensi, kebutuhan Node.js, dan kerentanan diambil dari `registry.npmjs.org` pada 1 Januari 2027. Perilaku alat dibaca dari kode paketnya. Sumber 1 sampai 3 dibaca lewat kutipan hasil pencarian, bukan halaman penuhnya.

1. [Playwright: Accessibility testing](https://playwright.dev/docs/accessibility-testing)
2. [Lighthouse CI: Configuration](https://googlechrome.github.io/lighthouse-ci/docs/configuration.html)
3. [GitHub runner images: Ubuntu 24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)
