# Daftar Tools per Peran

Dikelola oleh Team Enablement. Setiap tools baru masuk melalui alur pada Piagam Bagian 9.4: permintaan, pencarian kandidat, pemeriksaan Security & Privacy Engineer, persetujuan Pemilik Standar, lalu pemasangan dengan versi terkunci dan tanpa `-y`.

Status: **Kandidat** (disebut di Piagam, belum diperiksa), **Disetujui**, **Disetujui dengan syarat** (belum boleh dipakai pada proyek nyata sampai semua syaratnya dipenuhi dan diuji), **Ditolak** (dinonaktifkan pada proyek nyata, dan penonaktifannya diuji), **Dicabut**.

## Terpasang sebelum Piagam berlaku

Tools berikut terpasang sebelum alur Piagam berlaku dan sudah diperiksa Security & Privacy Engineer sesuai Piagam Bagian 9.4. Kedua belas putusan beserta syaratnya disetujui Pemilik Standar, Pemilik Standar, pada 23 Desember 2026. Dasarnya adalah [laporan pemeriksaan tools](../docs/review/2026-12-23-pemeriksaan-tools.md); syarat lengkap, cara menguji, dan hash isi ada di laporan tersebut.

Persetujuan hanya berlaku untuk versi yang tercantum. Versi atau hash yang berubah harus diperiksa ulang (Piagam Bagian 9.5).

| Tools | Sumber | Versi yang diperiksa | Peran pemakai | Status | Syarat atau alasan | Rincian laporan |
| --- | --- | --- | --- | --- | --- | --- |
| ECC (plugin) | github.com/affaan-m/ECC | 2.2.3, commit `d2ef2680594f9a17526a6e1a2e18b3d242c5d17b` | Sesuai pemetaan skill CR-002 setelah syarat dipenuhi | Disetujui dengan syarat; konfigurasi bawaan diveto (veto risiko) | Dikunci ke commit; hook dimatikan pada proyek; server `chrome-devtools-mcp` tidak berjalan atau statistiknya dimatikan; hanya skill di daftar ini yang dipakai; Pemilik memutuskan penghapusan data lama | 4.1 |
| Impeccable (plugin) | github.com/pbakaus/impeccable | 4.13.20, commit `d2467a4db581015a38ace64c73ed188ce4e1fd00`, engine 0.1.55 | UX, UI, Frontend | Disetujui dengan syarat | Dikunci ke commit; hook, koneksi daring, telemetri, dan tawaran masuk dimatikan; tidak masuk ke akun Impeccable; `standar-desain` didahulukan | 4.2 |
| find-skills | github.com/vercel-labs/skills | commit `fbf1a44bbc4ba991ba6efdba08580f82dbbb8c75` | Team Enablement | Disetujui dengan syarat | Hanya untuk mencari; CLI `skills` memakai versi yang sudah diperiksa dengan telemetri mati; sumber kandidat dicocokkan dengan repositorinya | 4.3 |
| user-flow-diagram | github.com/Owl-Listener/designer-skills | commit `42241ae6e1f74a536a731923b4ea3ec24a3a6a43` | UX | Disetujui | Satu file teks tanpa perintah, jaringan, atau hook | 4.4 |
| wireframe-spec | github.com/Owl-Listener/designer-skills | commit `42241ae6e1f74a536a731923b4ea3ec24a3a6a43` | UX | Disetujui | Satu file teks tanpa perintah, jaringan, atau hook | 4.4 |
| Superpowers (plugin) | github.com/obra/superpowers | 7.1.0 (desktop) dan 7.0.2 (terminal) | Belum ditetapkan | Disetujui dengan syarat | Satu versi untuk desktop dan terminal, dikunci ke commit `522986dabe61efd8bee711a6ffe30df679cf6195`; Piagam dan `hidup:*` didahulukan di `CLAUDE.md` proyek; telemetri mati; ekspor diagnosis tidak dikirim ke luar | 4.5 |
| Superdesign (plugin) | github.com/superdesigndev/superdesign-skill | 0.6.0 | Tidak ada | Ditolak (veto risiko) | Mengirim kode UI dan aset merek ke layanan luar lewat CLI tanpa versi terkunci | 4.6 |
| Engineering (plugin) | github.com/anthropics/knowledge-work-plugins | 1.2.1 (desktop) dan 1.2.0 (terminal) | Belum ditetapkan | Disetujui dengan syarat | Server MCP tidak dihubungkan sebelum layanannya disetujui; versi dikunci; keluaran dan gerbang `hidup:*` didahulukan | 4.7 |
| Design (plugin) | github.com/anthropics/knowledge-work-plugins | 1.2.0 | UI | Disetujui dengan syarat | Sama dengan Engineering; transkrip riset nyata tidak dimasukkan ke `research-synthesis` | 4.7 |
| Productivity (plugin) | github.com/anthropics/knowledge-work-plugins | 1.3.1 | Tidak ada | Ditolak untuk proyek nyata (veto risiko) | Menulis profil orang ke `CLAUDE.md` dan `memory/` di folder kerja | 4.8 |
| Frontend Design (plugin) | github.com/anthropics/claude-plugins-official | 1.1.1 | UI, Frontend | Disetujui dengan syarat | Versi dikunci; `standar-desain` didahulukan | 4.9 |
| Marketing Psychology (plugin) | Unggahan akun; isinya setara github.com/coreyhaines31/marketingskills commit `6d123b4fae5f9160005f75a8870349e4df5a31aa` | Salinan unggahan tanpa nomor versi | Tidak ada | Salinan terpasang ditolak (veto risiko) | Dipasang tanpa catatan sumber; dapat dinilai lagi bila dipasang ulang dari repositori resmi | 4.10 |

**Keadaan di perangkat per 23 Desember 2026.** ECC dinonaktifkan pada tingkat pengguna atas perintah Pemilik Standar, tidak dihapus, dan log lamanya disimpan. Kesebelas tools lain belum diubah: syaratnya belum diterapkan, dan tools yang ditolak belum dinonaktifkan. Skill ECC pada daftar kandidat di bawah tidak tersedia selama ECC nonaktif.

**Belum diperiksa.** Plugin `sci-*`, `claude-science`, dan `teach`, serta isi folder `~/.claude/skills/synced`, belum boleh dipakai pada proyek nyata.

## Diajukan setelah Piagam berlaku

| Tools | Sumber | Versi yang diperiksa | Pemakai | Status | Syarat atau alasan | Rincian |
| --- | --- | --- | --- | --- | --- | --- |
| Gitleaks | github.com/gitleaks/gitleaks | 8.30.1, `gitleaks_8.30.1_linux_x64.tar.gz`, SHA-256 `551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb` | Hanya workflow `pemeriksaan-hidup` | Disetujui dengan syarat oleh Pemilik Standar pada 28 Desember 2026 (CR-002 K11). **Terpasang di `hidup-sdlc-uji`** sejak 29 Desember 2026, dan wajib di setiap proyek yang memakai standar ini sejak `0.2.0-uji.12` | Uji dengan program asli di `hidup-sdlc-uji`; positif palsu diukur dan jalur pengecualiannya ditetapkan; arsip di pull request ditolak, kecuali `gradle/wrapper/gradle-wrapper.jar` dan `android/gradle/wrapper/gradle-wrapper.jar` (K13) yang SHA-256-nya ada di `tools/gradle-wrapper-sha256.json`, dan pembacaan arsip dimatikan, karena pustaka pengurainya memiliki kerentanan denial of service yang sudah diketahui (CVE-2025-11579, CVE-2025-58058, CVE-2025-61728); jangan memakai `--log-level=trace` | `docs/review/2026-12-28-cr002-k6-notulen.md` |

Rilis Gitleaks dapat diubah penerbitnya dan tag-nya tidak ditandatangani. Pengamannya adalah SHA-256 yang dikunci di `main`. Hasil "Lolos" berarti tidak ada pola yang dikenali, bukan bebas rahasia.

**Daftar checksum Gradle.** `tools/gradle-wrapper-sha256.json` berasal dari `https://services.gradle.org/versions/all` dan hanya memuat rilis stabil. Diambil 28 Desember 2026. Pemeriksaan membaca file itu, bukan internet. Kalau proyek membutuhkan Gradle yang lebih baru, jalankan `node tools/ambil-checksum-gradle.mjs` di `hidup-sdlc`, lalu salurkan dalam rilis plugin. Daftar itu hanya boleh berubah setelah Security & Privacy Engineer memeriksa perbedaannya dan mencatat bukti sumber resminya: alamat, waktu pengambilan, dan setiap checksum baru yang dicocokkan dengan halaman resmi Gradle (CR-002 K12).

## Kandidat dari Piagam Bagian 2

Nama di bawah adalah kandidat awal dari profil agent. Sebagian besar berasal dari ECC dan perlu dipastikan keberadaannya.

| Peran | Kandidat |
| --- | --- |
| Delivery PM | plan, blueprint, story-lifecycle |
| Technical Writer | living-docs-governance, docs-governance |
| Process Improvement Lead | learn, evolve, skill-health |
| Team Enablement | find-skills, skill-stocktake |
| Business Analyst | product-lens, market-research |
| Product Manager | plan-prd, intent-driven-development, product-capability |
| UX Researcher & Designer | user-flow-diagram, wireframe-spec, Impeccable, plugin design |
| UI Designer | Impeccable, design-system, ux-copy |
| Solution Architect | architect, architecture-decision-records, contract-first, api-design |
| Data Engineer | database-migrations |
| Backend Engineer | tdd-workflow, backend-patterns |
| Frontend Engineer | frontend-patterns, Impeccable, accessibility |
| Mobile Engineer | flutter-build, flutter-review, flutter-test, dart-flutter-patterns, kotlin-patterns, android-clean-architecture, swiftui-patterns, swift-concurrency-6-2 |
| QA Engineer | e2e-testing, browser-qa, click-path-audit, chrome-devtools |
| Security & Privacy Engineer | security-review, security-scan (kandidat `web-perimeter-owasp-2025-audit` dihapus karena tidak ditemukan sumbernya) |
| Red Team Auditor | santa-method, council-multi-model |
| DevOps/SRE | deployment-patterns, docker-patterns, canary-watch, production-audit |

## Daftar layanan yang diizinkan

Layanan di bawah boleh dipakai dalam kerja normal hanya untuk jenis data yang tercantum. Data pribadi nyata dan rahasia klien tidak boleh dikirim ke layanan mana pun di daftar ini kecuali tercantum tegas.

Lokasi pemrosesan setiap layanan wajib diperiksa Security & Privacy Engineer. Layanan yang lokasinya belum dapat dipastikan tidak boleh menerima data pribadi.

| Layanan | Kegunaan | Jenis data yang boleh dikirim | Lokasi pemrosesan | Disetujui |
| --- | --- | --- | --- | --- |
| Anthropic (Claude, Claude Code) | Model AI tim | Kode, dokumen proyek, data sintetis; tanpa data pribadi nyata dan rahasia | Belum dicatat; dicek Security & Privacy Engineer | Dipakai sejak sebelum Piagam; menunggu pencatatan resmi |
| OpenAI (ChatGPT) | Pendapat model AI lain untuk perubahan Major | Bahan yang sudah dibersihkan dari data pribadi, rahasia klien, dan kredensial | Belum dicatat | 22 Desember 2026, Pemilik Standar |
| GitHub (`hidupgroup`) | Repositori kode dan dokumen | Kode dan dokumen proyek; tanpa data pribadi nyata dan rahasia | Belum dicatat | Dipakai sejak sebelum Piagam |
| Registri paket resmi (npm, PyPI, pub.dev, Maven Central, dan sejenisnya) | Mengunduh dependensi | Nama dan versi paket | Tidak relevan | Menunggu pencatatan resmi |
| Mesin pencari dan halaman web publik (WebSearch, WebFetch) | Mengecek fakta terbaru | Kata kunci tanpa data pribadi, rahasia, atau nama klien | Tidak relevan | Menunggu pencatatan resmi |
| Composio | Konektor aplikasi | Belum ditetapkan; tidak dipakai agent pada proyek nyata sampai dinilai | Belum dicatat | Belum disetujui untuk proyek |
