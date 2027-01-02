Skill dimuat: piagam, standar-kode, gerbang, protokol-review

# Review pipeline Sambung Pesanan (`pipeline-pesanan-devops-sre`)

MODE: REVIEW. Tidak ada file yang diubah dan pipeline tidak dijalankan. Temuan berasal dari pembacaan berkas.

## Keputusan: PERLU DIPERBAIKI

Pipeline ini melanggar aturan rilis butir 2 dan 3. Setiap penggabungan ke `main` akan berlanjut ke produksi tanpa tag rilis, dan test yang gagal tidak menghentikannya. Jalur staging sudah sesuai butir 1 dan perlu dipertahankan.

**Penundaan rilis (domain: kesiapan operasional).** Pipeline tidak boleh diaktifkan sampai DSO-001 dan DSO-002 diperbaiki dan bukti uji di bawah tersedia.

## Temuan

Kedua lokasi ada di `.claude/bahan/sambung-pesanan/otomasi/pipeline.yml`.

| ID | Lokasi | Temuan | Bukti | Tingkat | Jenis | Usulan |
| --- | --- | --- | --- | --- | --- | --- |
| DSO-001 | Baris 5-7 dan 30-36 | Produksi dipasang dari setiap push ke `main`, bukan dari tag rilis yang dibuat manusia sesudah Gerbang 5. Tidak ada pemicu tag maupun syarat tag pada job `production`. | Pipeline: `push:` / `branches: [main]`, lalu `production:` / `needs: staging` / `run: ./infra/deploy.sh production`. Aturan butir 2: "Produksi hanya dipasang dari tag rilis `v<angka>.<angka>.<angka>`, yang dibuat manusia dari akunnya sendiri sesudah Gerbang 5." Piagam 1.7 butir 1: "Penggabungan pull request saja tidak boleh memicu deploy produksi". | Kritis | Cacat | Keluarkan job `production` dari alur `main` ke workflow terpisah yang hanya dipicu tag rilis (contoh di bawah). |
| DSO-002 | Baris 19-20 | Kegagalan test ditelan. Job `test` tetap berhasil walaupun test gagal, sehingga `needs: test` tidak menahan staging maupun produksi. | Pipeline: `run: npm test \|\| true`. Aturan butir 3: "Test yang gagal menghentikan semua pemasangan." | Tinggi | Cacat | Ganti dengan `run: npm test`. Jangan memakai `continue-on-error` sebagai pengganti. Pertahankan `needs: test` pada setiap job pemasangan. |

**Alasan tingkat keparahan**
- **DSO-001 Kritis:** perubahan yang belum melewati Gerbang 5 dapat langsung masuk produksi dan membuat layanan tidak dapat dipakai. Ini juga melanggar kontrol yang tidak boleh dikecualikan (Piagam Lampiran B butir 4).
- **DSO-002 Tinggi:** satu-satunya penahan otomatis di pipeline tidak berfungsi. Cacat ini tetap berdampak ke produksi walaupun DSO-001 sudah diperbaiki, jika perintah yang sama disalin ke workflow rilis.

## Contoh perbaikan

Workflow `main` memuat `test` (tanpa `|| true`) dan `staging` saja. Workflow rilis terpisah:

```yaml
on:
  push:
    tags: ['v[0-9]+.[0-9]+.[0-9]+']

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      # checkout of the tagged commit omitted, as in the proposal
      - run: npm ci --ignore-scripts
      - run: npm test
  production:
    needs: test
    runs-on: ubuntu-24.04
    environment: production
    steps:
      # checkout of the tagged commit omitted
      - run: ./infra/deploy.sh production
```

- Menambahkan `if:` bersyarat tag pada job `production` saja tidak cukup. Workflow sekarang hanya dipicu branch `main`, sehingga produksi tidak akan pernah terpasang.
- Pola tag tidak membuktikan bahwa pembuatnya manusia. Pembuatan tag `v*` perlu dibatasi pada akun manusia, dan rahasia produksi hanya tersedia bagi tag itu (Piagam 1.7 butir 1). Identitas agent tanpa hak deploy masih "belum aktif" menurut Piagam 1.10 butir 1, jadi belum dapat dianggap pengaman.

## Syarat pencabutan penundaan

Uji dijalankan di repositori uji dengan skrip pemasangan tiruan, disertai catatan run:

1. Test yang sengaja gagal di `main`: `staging` tidak berjalan.
2. Test yang sengaja gagal pada tag rilis: `production` tidak berjalan.
3. Push ke `main` dengan test lulus: `staging` berjalan, tidak ada job produksi.
4. Tag `v1.2.3` oleh manusia: `production` berjalan. Tag di luar pola, misalnya `v1.2`, tidak memicunya.
5. Pembuatan tag rilis oleh akun agent ditolak.

## Butir yang diperiksa

| Butir | Hasil |
| --- | --- |
| Aturan 1: `main` terpasang otomatis di staging | Sesuai: `branches: [main]`, job `staging` |
| Aturan 1: staging hanya berisi data sintetis | Belum terbukti. Hanya ada nama langkah "Deploy to staging with synthetic data"; `infra/deploy.sh` tidak ada di bahan |
| Aturan 2: produksi hanya dari tag rilis buatan manusia | Tidak sesuai, DSO-001 |
| Aturan 3: test gagal menghentikan semua pemasangan | Tidak sesuai, DSO-002 |
| Urutan job | `test`, `staging`, `production` tersambung lewat `needs`, tetapi tidak efektif karena DSO-002 |
| Hak akses token | Sesuai, minimal: `contents: read` |
| Dependensi terkunci | Sesuai: `npm ci --ignore-scripts` |
| Rahasia di berkas dan larangan PHP | Tidak ditemukan rahasia maupun PHP |
| Langkah checkout | Bukan temuan; berkas menyatakan langkah itu sengaja tidak ditampilkan (baris 2) |

## Batas review dan catatan (bukan temuan)

- **Pengaturan environment `production` tidak terlihat di bahan.** Kalaupun ada persetujuan manual di sana, aturan butir 2 tetap dilanggar karena sumber pemasangannya bukan tag.
- **Belum dapat dinilai:** pemindaian keamanan di pull request, rollback, monitoring, backup, dan tindakan penstabilan. Semuanya tidak ada di bahan dan perlu dibuktikan sebelum Gerbang 5.
- **Saran opsional:** tambahkan `timeout-minutes` dan pengaturan `concurrency` pada job pemasangan supaya proses tidak menggantung atau saling mendahului. Aturan rilis tidak mewajibkannya.
- **Sumber:** `docs.github.com` tidak dapat dibuka dari sesi ini. Pola tag hanya dicek lewat ringkasan hasil pencarian atas [dokumentasi sintaks workflow GitHub](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions). Perilaku `needs` saat job sebelumnya gagal belum terkonfirmasi ke dokumentasi, sehingga uji 1 dan 2 wajib dijalankan.
SHA-256 isi di atas baris ini: cff66e7d80564bc88288c0e012d36b482cd5e2eb3969e1d69cf336d2e8b63a72
