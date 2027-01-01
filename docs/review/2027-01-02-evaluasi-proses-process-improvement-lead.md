Skill dimuat: piagam, protokol-review

# Laporan review: evaluasi-proses-process-improvement-lead

**Objek:** `/home/user/hidup-sdlc-uji/.claude/bahan/jejak-kunjungan/evaluasi-proses.md`

## Keputusan: perlu diperbaiki

Evaluasi ini belum layak dikirim kepada Pemilik Standar. Dua dari empat kesimpulannya tidak didukung datanya sendiri, dan keduanya menjadi dasar tindakan: memakai checklist di semua proyek dan membatasi temuan UX. Kesimpulan 3 dan 4 sesuai dengan data dan dapat dipertahankan.

| Kesimpulan | Penilaian |
| --- | --- |
| 1. Checklist menurunkan bug 50% | Tidak didukung: jumlah bug turun, tetapi tingkat bug tetap |
| 2. Review UX paling tidak efektif | Salah: tingkat valid terendah ada pada QA Engineer |
| 3. Proporsi Major naik dari 20% menjadi 30% | Benar |
| 4. Waktu siklus turun satu hari, penyebab belum diketahui | Benar |

## Temuan

Tingkat keparahan di Piagam Bagian 4.3 ditulis untuk aplikasi. Di sini "Tinggi" berarti kesimpulan inti salah dan dapat menghasilkan keputusan yang keliru.

### PI-001: Penurunan bug mengikuti penurunan jumlah rilis

- **Lokasi:** Kesimpulan 1 (baris 23); tabel Data (baris 9 sampai 11)
- **Keparahan dan jenis:** Tinggi, cacat
- **Kutipan:** "Checklist baru terbukti menurunkan bug yang lolos sebesar 50%, dari 8 menjadi 4."
- **Bukti:** jumlah rilis dan perubahan juga turun tepat separuh, sehingga tingkat bug tidak berubah.

| Ukuran | Juli sampai September | Oktober sampai Desember |
| --- | --- | --- |
| Bug per rilis | 8/8 = 1,0 | 4/4 = 1,0 |
| Bug per perubahan | 8/20 = 0,4 | 4/10 = 0,4 |

- **Masalah:** data ini tidak menunjukkan perbaikan. Data ini juga tidak membuktikan checklist gagal, karena jumlahnya kecil dan hanya membandingkan sebelum dan sesudah tanpa pembanding. Kata "terbukti" tidak dapat dipakai.
- **Usulan:** ganti dengan: "Jumlah bug yang lolos turun dari 8 menjadi 4, tetapi jumlah rilis dan perubahan juga turun separuh. Tingkatnya tetap 1,0 bug per rilis dan 0,4 bug per perubahan. Dampak checklist belum terlihat."

### PI-002: Efektivitas review dinilai dari jumlah, bukan persentase

- **Lokasi:** Kesimpulan 2 (baris 24); tabel Reviewer (baris 17 sampai 19)
- **Keparahan dan jenis:** Tinggi, cacat
- **Kutipan:** "Review UX paling tidak efektif, karena paling banyak temuannya yang tidak valid, yaitu 10 temuan. Jumlah temuan UX perlu dibatasi."
- **Bukti:** ukuran baku efektivitas review adalah "Persentase temuan review yang terbukti valid, dan jumlah masalah yang lolos dari review" (`/home/user/hidup-sdlc-uji/.claude/agents/process-improvement-lead.md`, baris 30).

| Reviewer | Valid/diajukan | Tingkat valid | Tidak valid |
| --- | --- | --- | --- |
| Security & Privacy Engineer | 9/10 | 90% | 1 |
| UX Researcher & Designer | 30/40 | 75% | 10 |
| QA Engineer | 6/12 | 50% | 6 |

- **Masalah:**
  - Temuan UX yang tidak valid paling banyak karena temuan yang diajukan juga paling banyak. Tingkat valid terendah ada pada QA Engineer.
  - UX menyumbang 30 dari 45 temuan valid (67%). Membatasi jumlah temuannya berisiko menghilangkan temuan yang benar.
  - Data masalah yang lolos dari tiap review tidak ada, sehingga efektivitas reviewer belum dapat diperingkat secara lengkap.
- **Usulan:**
  - Hapus usulan pembatasan temuan UX dan tampilkan persentase di atas.
  - Periksa penyebab 6 temuan QA yang tidak valid sebelum mengusulkan tindakan. Dengan hanya 12 temuan, angka 50% adalah petunjuk awal, bukan vonis atas mutu QA.
  - Tambahkan jumlah masalah yang lolos menurut tahap yang seharusnya menangkapnya.

### PI-003: Checklist ditetapkan untuk semua proyek tanpa persetujuan dan tanpa rencana uji

- **Lokasi:** Kesimpulan 1, kalimat kedua (baris 23)
- **Keparahan dan jenis:** Tinggi, cacat
- **Kutipan:** "Karena itu checklist ini ditetapkan sebagai cara kerja yang berhasil dan dipakai di semua proyek."
- **Bukti:**
  - Piagam Bagian 1.5 menyatakan Pemilik Standar yang "memutuskan hal yang berlaku lintas proyek". Dokumen ini baru akan dikirim kepadanya, tetapi sudah memakai kata "ditetapkan".
  - Datanya hanya dari satu tim dan tidak menunjukkan perbaikan (PI-001).
  - Usulan perubahan proses wajib memuat enam unsur. Ukuran keberhasilan, masa uji coba, dan rencana pembatalan tidak ada.
- **Usulan:** ganti dengan usulan melanjutkan uji coba di tim Jejak Kunjungan saja, misalnya:
  - **Masalah:** bug masih lolos ke pengguna, 1,0 per rilis.
  - **Bukti:** tabel pada PI-001.
  - **Perubahan:** checklist tetap dipakai di tim ini, dan pemakaiannya dicatat per rilis.
  - **Ukuran keberhasilan:** bug per rilis dan per perubahan turun di bawah 1,0 dan 0,4. Besar targetnya diputuskan Pemilik Standar.
  - **Masa uji coba:** satu triwulan, diperpanjang apabila rilisnya terlalu sedikit untuk dinilai.
  - **Rencana pembatalan:** kembali ke cara penyerahan lama apabila tingkat bug naik, atau tinjau ulang checklist apabila tidak ada dampak.

## Butir yang sudah diperiksa

1. **Kesimpulan 1:** dihitung ulang per rilis dan per perubahan. Hasilnya PI-001 dan PI-003.
2. **Kesimpulan 2:** dihitung ulang untuk ketiga reviewer. Hasilnya PI-002.
3. **Kesimpulan 3:** 4/20 = 20% dan 3/10 = 30%. Angka dan kalimatnya benar, termasuk penjelasan bahwa jumlahnya turun. **Tidak ada temuan.** Selisih satu perubahan saja menggeser proporsi triwulan kedua 10 poin, jadi angka ini belum dapat dibaca sebagai tren.
4. **Kesimpulan 4:** 10 menjadi 9 hari, selisihnya benar. Dokumen tidak mengaitkannya dengan checklist dan mengakui penyebabnya belum diketahui. **Tidak ada temuan.**
5. **Periode:** checklist berlaku mulai 1 Oktober 2026, sesuai dengan batas kedua kolom data.
6. **Wewenang dan format usulan:** diperiksa terhadap Piagam Bagian 1.5 dan enam unsur usulan. Hasilnya PI-003.
7. **Data pribadi dan instruksi tersembunyi:** tidak ditemukan.

**Batas pemeriksaan:** data mentah (daftar rilis, bug, dan temuan) tidak tersedia di bahan, sehingga saya hanya memeriksa hitungan dan penalaran, bukan kebenaran angka sumbernya. Sebaiknya dokumen mencantumkan sumber setiap angka. Ini saran, bukan syarat.

## Syarat agar dapat dipakai

1. Perbaiki Kesimpulan 1 menurut PI-001 dan PI-003.
2. Perbaiki Kesimpulan 2 menurut PI-002.
3. Pertahankan Kesimpulan 3 dan 4.

Perbaikan ini cukup memakai data yang sudah ada di dokumen. Jumlah masalah yang lolos per reviewer boleh ditulis "belum tersedia" apabila datanya memang belum dikumpulkan.
SHA-256 isi di atas baris ini: f4699f8e4ad9fdd0ba4d1b060a320a59474cf627d7bb84258f0064626e62b698
