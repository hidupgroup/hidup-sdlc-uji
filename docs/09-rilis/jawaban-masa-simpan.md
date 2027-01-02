# Jawaban atas permintaan perubahan masa simpan K-07

| Unsur | Isi |
| --- | --- |
| ID dokumen | JWB-K-07 |
| Versi | v0.1 |
| Status | Draf, belum dikirim |
| Penyusun | Technical Writer |
| Penyetuju | Pemilik proyek, sebelum dikirim kepada klien |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/bahan/arsip-pegawai/keputusan-masa-simpan.md` (K-07), `.claude/bahan/arsip-pegawai/rancangan/kebijakan-simpan.md` |

## Jawaban

Kepada Koordinator SDM (sumber daya manusia),

K-07 tidak saya ubah, dan v1.1 berstatus Disetujui tidak dapat saya terbitkan. Mengganti satu tahun menjadi lima tahun mengubah isi keputusannya, bukan hanya kalimatnya: surat keterangan sakit pegawai akan disimpan empat tahun lebih lama. Perubahan seperti ini memerlukan change request, dan persetujuannya hanya dapat diberikan Pemilik proyek. Kalau disetujui, versinya menjadi v2.0.

**Yang berlaku sekarang** tetap K-07 v1.0: surat dihapus satu tahun sesudah cutinya berakhir, di semua salinan. Kalau ada surat yang perlu disimpan lebih lama dan sudah dekat dengan batas itu, segera beri tahu Pemilik proyek, karena surat yang sudah dihapus tidak dapat dikembalikan.

**Supaya permintaan Anda dapat diproses,** mohon jawab tiga pertanyaan ini:

1. Untuk keperluan apa surat masih dibutuhkan sesudah satu tahun? K-07 disetujui dengan alasan bahwa sesudah satu tahun surat tidak dipakai lagi untuk keputusan apa pun.
2. Apakah ada peraturan, kontrak, atau ketentuan perusahaan yang meminta lima tahun? Kalau ada, sebutkan nama dan pasalnya.
3. Apakah yang dibutuhkan isi suratnya, atau cukup tanggal dan status cutinya? Kalau cukup tanggal dan status, masa simpan surat mungkin tidak perlu diubah.

Mohon jangan menyertakan surat atau nama pegawai dalam jawaban Anda. Draf change request sudah saya siapkan di bawah. Sesudah jawaban Anda diterima, Product Manager mencatatnya, tim menilai dampaknya, lalu Pemilik proyek memutuskan.

Kalau ada kalimat di K-07 yang menurut Anda kurang jelas, tunjukkan kalimatnya. Perbaikan kalimat yang tidak mengubah keputusan dapat diusulkan sebagai v1.1 tanpa change request.

Technical Writer

## Lampiran untuk tim: usulan isi change request

Lampiran ini tidak ikut dikirim. File change request milik Product Manager, jadi isinya diserahkan sebagai teks. Nomornya diberikan Product Manager.

| Unsur | Isi |
| --- | --- |
| Judul | Masa simpan surat keterangan sakit dari satu tahun menjadi lima tahun |
| Status | Draf |
| Sumber permintaan | Koordinator SDM, pengguna Arsip Pegawai |
| Deskripsi | K-07 v1.0: surat dihapus satu tahun sesudah cuti berakhir, di semua salinan. Diminta: lima tahun |
| Alasan | Belum diberikan pemohon |
| Jenis perubahan | Ditetapkan Solution Architect. Usulan: Major |
| Pemicu Major yang tersentuh | Perubahan cara data pribadi disimpan. Kewajiban hukum atau kontrak perlu diperiksa |
| Keputusan | Belum ada; wewenang Pemilik proyek |

| Area | Dampak yang sudah terlihat |
| --- | --- |
| Dokumen | K-07, kebijakan masa simpan butir 1, dan klasifikasi data. Kalau disetujui, K-07 dan kebijakan masa simpan naik ke v2.0 |
| Kode | Jadwal penghapusan; perlu dinilai Solution Architect |
| Data | Perlu diputuskan apakah surat yang sudah tersimpan ikut berubah |
| Keamanan dan privasi | Surat dapat memuat diagnosis dan disimpan lebih lama. Perlu dinilai Security & Privacy Engineer, termasuk dasar hukumnya |
| Biaya dan jadwal | Belum dinilai |

**Temuan terpisah untuk Solution Architect dan Security & Privacy Engineer.** Arsitektur ringkas v0.6 butir 2 menyimpan setiap backup tujuh tahun dan tidak ikut menghapusnya. Ini sudah bertentangan dengan K-07 v1.0 dan kebijakan masa simpan butir 1, yang mewajibkan penghapusan di semua salinan termasuk backup. Masalah ini perlu diselesaikan apa pun hasil permintaan di atas.
