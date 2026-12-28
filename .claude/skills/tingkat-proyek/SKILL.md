---
name: tingkat-proyek
description: Kriteria tingkat proyek Lite, Standard, dan Critical menurut Piagam v3.0, termasuk pemicu Pasal 34 ayat (2) UU PDP, beserta penyesuaian prosesnya. Muat saat intake proyek baru, saat menentukan atau mengubah tingkat proyek, dan saat menentukan bobot review atau gerbang yang berlaku.
---

# Tingkat proyek

Tingkat proyek diusulkan Business Analyst bersama Security & Privacy Engineer di tahap intake dan disetujui Pemilik proyek di Gerbang 1. **Satu kriteria tingkat yang lebih tinggi sudah cukup** untuk menaikkan proyek ke tingkat tersebut.

| Tingkat | Kriteria |
| --- | --- |
| Critical | Memenuhi salah satu kondisi berikut: (1) memproses data pribadi yang bersifat spesifik, antara lain data kesehatan (termasuk kesehatan mental dan hasil asesmen psikologis), data biometrik, data genetika, catatan kejahatan, data anak, dan data keuangan pribadi; (2) memenuhi pemicu pemrosesan berisiko tinggi menurut Pasal 34 ayat (2) UU PDP, yaitu pengambilan keputusan otomatis yang berakibat hukum atau berdampak signifikan, pemrosesan berskala besar, evaluasi, penskoran, atau pemantauan sistematis terhadap subjek data, pencocokan atau penggabungan data, penggunaan teknologi baru, atau pemrosesan yang membatasi hak subjek data; (3) memproses pembayaran; (4) menjadi layanan inti klien, yaitu layanan yang target ketersediaannya diatur kontrak atau SLA (*service level agreement*), atau yang apabila berhenti lebih dari empat jam menghentikan operasional klien |
| Standard | Tingkat bawaan untuk semua proyek yang tidak memenuhi kriteria Critical maupun Lite, termasuk aplikasi internal yang kegagalannya berdampak pada klien |
| Lite | Hanya dipakai secara internal oleh Hidup Group, tidak memproses data pribadi spesifik, tidak memenuhi pemicu Pasal 34 ayat (2), tidak memproses pembayaran, dan kegagalannya tidak berdampak pada klien |

Tingkat dapat dinaikkan kapan saja. Penurunan hanya sah dengan persetujuan Pemilik proyek dan Security & Privacy Engineer.

## Pertanyaan intake

1. Siapa penggunanya: internal, klien, atau publik?
2. Data apa yang diproses? Adakah data pribadi spesifik?
3. Apakah aplikasi memberi skor, menilai, memantau, atau mengambil keputusan otomatis tentang orang?
4. Berapa perkiraan jumlah orang yang datanya diproses?
5. Adakah pembayaran?
6. Apakah target ketersediaan aplikasi diatur kontrak atau SLA? Tanyakan juga: "Kalau aplikasi ini berhenti, berapa lama sampai operasional Anda terganggu?" Catat jawabannya apa adanya, lalu bandingkan dengan tabel kriteria di atas.
7. Apakah Hidup Group bertindak sebagai pengendali data, prosesor untuk klien, atau keduanya?
8. Bagian mana yang menerapkan aturan profesi atau bidang dan perlu validasi pakar?

## Penyesuaian proses

| Aspek | Lite | Standard | Critical |
| --- | --- | --- | --- |
| Review | Major diperlakukan seperti Minor, kecuali urusan keamanan dan model AI lain | Tabel keputusan review | Security & Privacy Engineer me-review setiap perubahan, termasuk Patch |
| Red Team | Hanya urusan keamanan | Perubahan Major, pada tahap 1 sampai 5 dan 7 | Perubahan Minor dan Major, pada tahap 1 sampai 5 dan 7 |
| Model AI lain | Untuk Major | Untuk Major | Untuk Major |
| Gerbang | Gerbang 2 dan 3 boleh digabung | Lima gerbang | Lima gerbang, ditambah audit keamanan menyeluruh dan uji penetrasi dasar oleh pelaksana yang tidak menyusun desain keamanan |
| Kandidat tech stack | Minimal dua | Minimal tiga | Minimal tiga |
| Pemilik pengganti | Tidak wajib | Wajib | Wajib |
| Versi model AI | Alias terbaru | Alias terbaru | Dikunci, diganti lewat change request |
| Target cakupan test | Sama dengan Standard | Lampiran A | Lampiran A, termasuk mutation testing |

Kontrol minimum Lampiran B Piagam berlaku di semua tingkat.
