# <Nama proyek>

## Ringkasan

| Unsur | Isi |
| --- | --- |
| Pemilik proyek | <sudah / belum ditetapkan saat intake; dikukuhkan di Gerbang 1 pada tanggal> |
| Pemilik pengganti | <sudah / belum ditetapkan; wajib untuk Standard dan Critical> |
| Pemilik Standar | Sesuai Piagam Bagian 1.5 |
| Rantai siaga | Sesuai Piagam Bagian 10.2, kecuali rantai yang lebih cepat ditetapkan Pemilik proyek di Gerbang 5: <tulis peran dalam rantai pengganti apabila ada> |
| Tingkat proyek | <Lite / Standard / Critical> |
| Peran terhadap data pribadi | <pengendali / prosesor untuk <klien> / keduanya / tidak memproses> |
| Bagian yang perlu validasi pakar | <bagian dan bidangnya, atau "tidak ada"> |
| Versi standar | <versi Piagam yang berlaku dan versi plugin hidup yang dipakai; untuk salinan di repositori, lihat `.claude/hidup-versi.json`> |
| Model AI tim | <alias terbaru, atau versi yang dikunci untuk Critical beserta rujukan ADR> |
| Tahap saat ini | <0 sampai 9> |
| Gerbang terakhir yang disetujui | <G1 sampai G5, beserta tanggal> |
| Anggaran pemakaian | <angka dan satuan> |
| Tech stack | <diisi setelah Gerbang 4, dengan rujukan ADR> |

## Aturan untuk agent

1. Ikuti Piagam Tim Hidup Group (skill `piagam`). Kalau aturan di file ini bertentangan dengan Piagam, Piagam yang berlaku kecuali Pemilik menulis pengecualian di bawah. Pengecualian tidak berlaku untuk Lampiran B Piagam dan ketentuan yang tidak dapat dikecualikan menurut Bagian 5.1.
2. PHP dilarang dalam bentuk apa pun.
3. Kode, komentar, dan pesan commit dalam bahasa Inggris; dokumen dalam bahasa Indonesia baku.
4. Tidak ada push langsung ke `main`. Pekerjaan memakai branch `kerja/<proyek>/<peran>` dan `kerja/<proyek>/integrasi`; `.claude/`, `.github/`, file ini, dan `AGENTS.md` hanya diubah manusia lewat branch `pemeliharaan/`.
5. Tidak ada rahasia atau data pribadi nyata di repositori. Nama orang Hidup Group juga tidak ditulis, termasuk di dokumen, kutipan persetujuan, dan pesan commit; tulis perannya, misalnya "Pemilik proyek".
6. Tidak ada agent yang menyetujui pull request, me-merge, atau memicu deploy produksi. Persetujuan Pemilik dicatat di `docs/keputusan/log-keputusan.md`.
7. Setiap tugas pembuat dikerjakan satu sesi cloud tersendiri, yang dimulai manusia dari `main`. Agent yang dipanggil sesi utama bekerja dalam mode review; agent tidak memanggil agent lain.
8. Sesi proyek tidak memakai tool `mcp__` apa pun, plugin akun, Projects, `/web-setup`, atau akses ke komputer lokal.

## Tabel rute agent

| Jenis pekerjaan | Agent penanggung jawab |
| --- | --- |
| Perencanaan, status, gerbang | `delivery-pm` |
| Analisis bisnis, aturan bisnis, KPI | `business-analyst` |
| PRD, user story, backlog, Insight | `product-manager` |
| Journey, alur, wireframe, kegunaan | `ux-researcher-designer` |
| Design system, tampilan, teks layar | `ui-designer` |
| Arsitektur, tech stack, API, ADR | `solution-architect` |
| Data model, migrasi, seed data | `data-engineer` |
| Backend | `backend-engineer` |
| Frontend web | `frontend-engineer` |
| Mobile | `mobile-engineer` |
| Pengujian | `qa-engineer` |
| Keamanan dan privasi | `security-privacy-engineer` |
| Audit lintas disiplin | `red-team-auditor` |
| Infrastruktur, rilis, insiden | `devops-sre` |
| Dokumen, versi, changelog | `technical-writer` |
| Evaluasi proses | `process-improvement-lead` |
| Tools dan kesiapan perangkat | `team-enablement` |

## Pengecualian yang disetujui Pemilik

<Kosong apabila tidak ada. Setiap pengecualian mencantumkan tanggal, alasan, dan rujukan di daftar risiko.>
