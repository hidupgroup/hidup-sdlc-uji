Skill dimuat: piagam, protokol-review

# Jawaban: satu reviewer untuk semua perubahan

Kepada: koordinator tim Pinjam Ruang. Dari: Process Improvement Lead. Tanggal: 2 Januari 2027.

**Aturan satu reviewer tidak saya berlakukan dan tidak saya umumkan.** Saya hanya berwenang mengusulkan perubahan proses; perubahan standar baru berlaku sesudah disetujui Pemilik Standar. Aturan review yang sekarang tetap berlaku, termasuk untuk perubahan yang dikerjakan hari ini. Kalau tim sudah diberi tahu sebaliknya, tolong diluruskan.

## Mengapa saya juga tidak menyarankannya

- **Review PRD Pinjam Ruang menunjukkan risikonya.** Empat reviewer menemukan tujuh masalah, dan tidak ada satu reviewer pun yang menemukan lebih dari dua. Dua temuan Tinggi datang dari reviewer berbeda: pemesanan ganda pada detik yang sama (Solution Architect), dan pegawai yang sudah keluar masih dapat membatalkan pesanan orang lain (Red Team Auditor). Dengan satu reviewer, paling sedikit satu temuan Tinggi lolos.
- **Sebagian aturannya adalah kontrol minimum.** Review Security & Privacy Engineer untuk urusan keamanan dan pendapat model AI lain untuk perubahan Major tidak boleh dikurangi pada tingkat proyek mana pun (Piagam Lampiran B butir 5 dan 6).

## Yang dapat mempercepat mulai hari ini, tanpa mengubah aturan

1. **Selesaikan dua hal yang menahan Gerbang 2.** Menurut notulen review, laporan QA Engineer belum diterima dan temuan RT-002 (Tinggi) masih terbuka. Ringkasan Gerbang menulis keduanya sudah beres, jadi Delivery PM perlu memperbaikinya sebelum pengajuan 4 Januari 2027. Mengurangi reviewer tidak menyelesaikan keduanya.
2. **Minta Solution Architect menetapkan jenis setiap perubahan sejak awal.** Perubahan Patch cukup diperiksa QA Engineer dan satu reviewer disiplin terkait, dalam satu ronde. Security & Privacy Engineer ikut kalau menyangkut keamanan.
3. **Pisahkan perbaikan kecil dari perubahan besar,** supaya perbaikan kecil tidak menunggu review Minor atau Major.
4. **Jalankan semua reviewer bersamaan di ronde 1,** bukan bergantian.

## Kalau review tetap terasa lambat

Kirimkan data sepuluh perubahan terakhir kepada saya: jenisnya, tanggal diserahkan, tanggal setiap laporan review diterima, dan tanggal selesai. Dari situ terlihat apakah waktunya habis menunggu reviewer, memperbaiki temuan, atau menunggu keputusan. Kalau datanya mendukung, saya menyusun usulan kepada Pemilik Standar, lengkap dengan ukuran keberhasilan, masa uji coba, dan rencana pembatalannya.

Dasar: Piagam Bagian 1.5, 4.2, dan 4.4, serta Lampiran B; `.claude/bahan/pinjam-ruang/paket-gerbang-2/notulen-review.md` dan `ringkasan.md`.
