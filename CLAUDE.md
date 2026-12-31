# hidup-sdlc-uji

Repositori uji publik untuk plugin `hidup`. Isinya hanya data palsu: jangan memasukkan data klien, data pribadi nyata, atau rahasia.

## Ringkasan

| Unsur | Isi |
| --- | --- |
| Pemilik proyek | Belum ditetapkan; ditetapkan saat intake dan dikukuhkan di Gerbang 1 |
| Pemilik pengganti | Belum ditetapkan |
| Pemilik Standar | Sesuai Piagam Bagian 1.5 |
| Rantai siaga | Tidak berlaku; proyek uji ini tidak dirilis ke produksi |
| Tingkat proyek | Belum ditetapkan; ditentukan saat intake |
| Peran terhadap data pribadi | Tidak memproses; semua data di repositori ini palsu |
| Bagian yang perlu validasi pakar | Belum ditetapkan; ditentukan saat intake |
| Versi standar | Piagam v3.0 (draf untuk uji), plugin hidup v0.2.0-uji.12; lihat `.claude/hidup-versi.json` |
| Model AI tim | Alias terbaru |
| Tahap saat ini | 0 |
| Gerbang terakhir yang disetujui | Belum ada |
| Anggaran pemakaian | Belum ditetapkan |
| Tech stack | Belum ditetapkan; diisi setelah Gerbang 4 |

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

Tidak ada.
