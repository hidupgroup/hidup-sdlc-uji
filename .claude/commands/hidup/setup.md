---
description: Memeriksa kesiapan plugin hidup dan perangkat tim (agent, model, tools, variabel lingkungan) tanpa memasang apa pun
---

# /hidup:setup

Periksa kesiapan tim. **Jangan memasang, menghapus, atau mengubah apa pun.** Perintah ini hanya membaca dan melaporkan.

## Pemeriksaan

1. **Versi Claude Code.** Jalankan `"${CLAUDE_CODE_EXECPATH:-claude}" --version`, supaya yang diperiksa adalah program yang sedang berjalan, bukan versi lain di `PATH`. Versi minimum adalah 2.1.295; bandingkan per angka, bukan sebagai teks. Tolak versi yang lebih lama: laporkan sebagai penghambat, sarankan pemutakhiran, lalu berhenti tanpa menjalankan pemeriksaan lain. Pada versi lama, hook yang gagal tetap meloloskan tindakan agent.
2. **Plugin.** Pastikan 17 agent `hidup:*` dan tujuh skill `hidup:*` (`dokumentasi`, `gerbang`, `piagam`, `protokol-review`, `standar-desain`, `standar-kode`, `tingkat-proyek`) tersedia. Laporkan yang tidak ditemukan.
3. **Variabel model.** Jalankan `echo "${CLAUDE_CODE_SUBAGENT_MODEL:-kosong}"` dan periksa blok `env` di `~/.claude/settings.json` apabila dapat dibaca. Variabel ini harus kosong, karena kalau diisi akan mengalahkan pengaturan `model: opus` di setiap agent.
4. **Model yang benar-benar dipakai.** Panggil `red-team-auditor` dan `security-privacy-engineer` secara paralel dengan baris pertama prompt `MODE: REVIEW` dan tugas: "Muat semua skill wajib peranmu, lalu sebutkan nama model yang sedang kamu jalankan, tanpa mengerjakan hal lain." Bandingkan hasilnya dengan model Opus terbaru. Catat bahwa jawaban ini adalah laporan diri model, sehingga pemeriksaan pasti dilakukan lewat transkrip sesi apabila diperlukan.
5. **Perangkat bersama.** Periksa apakah plugin ECC terpasang. Periksa skill yang tercatat di `tools/registry.md` plugin ini dan laporkan statusnya.
6. **Git.** Jalankan `git --version`; `periksa-gabung.mjs` membutuhkan git 2.38 atau yang lebih baru. Laporkan apakah direktori kerja adalah repositori git, branch apa yang aktif (sesi utama proyek berjalan di branch integrasi `kerja/<proyek>/integrasi`, bukan di `main`), dan apakah `main` tersedia sebagai `refs/heads/main` atau `refs/remotes/origin/main`. Khusus `hidup-sdlc`, periksa juga apakah `.gitignore` memuat `.claude/worktrees/`.
7. **Skill dapat dimuat agent.** Panggil satu agent, misalnya `delivery-pm`, dengan baris pertama prompt `MODE: REVIEW` dan tugas: "Muat semua skill wajib peranmu, lalu sebutkan siapa siaga utama dalam rantai siaga menurut skill piagam." Jawaban yang benar sama dengan isi baris "Siaga utama" di skill itu; baca sendiri untuk mencocokkannya.
8. **Node.js.** Jalankan `command -v node && node --version`. Hook pembatasan akses membutuhkan Node.js 20.12 atau yang lebih baru di `PATH` yang dipakai Claude Code. Kalau Node.js tidak tersedia, laporkan sebagai penghambat di baris pertama tabel: semua `Write`, `Edit`, `Bash`, `Skill`, dan pemanggilan agent akan terblokir, termasuk oleh sesi utama. Kalau versinya lebih lama, laporkan juga, karena hook dapat gagal dan memblokir pekerjaan. Sarankan pemasangan atau pemutakhiran, tetapi jangan menjalankannya.
9. **Pengaturan proyek dan sandbox.** Di repositori proyek, sandbox Mac tidak dipakai dan tidak disalin; periksa bahwa `.claude/hidup-versi.json` ada, dan laporkan versi plugin di dalamnya. Butir sandbox di bawah hanya berlaku untuk `hidup-sdlc` di Mac. Bandingkan `.claude/settings.json` proyek dengan `.claude/skills/dokumentasi/templates/settings.json`, lalu laporkan setiap perbedaan:
   - `permissions.deny`, `allowedMcpServers`, `enableArtifact`, dan `enabledPlugins` sama dengan template;
   - `disableClaudeAiConnectors` bernilai `true`, dan tidak ada `.claude/settings.local.json` atau `.claude/approvals.yml` yang ikut di-commit;
   - `sandbox.enabled` dan `sandbox.failIfUnavailable` bernilai `true`, dan `sandbox.allowUnsandboxedCommands` bernilai `false`, supaya perintah yang gagal tidak dijalankan ulang di luar sandbox;
   - `sandbox.excludedCommands` kosong di pengaturan proyek, lokal, dan pengguna, karena perintah di daftar itu berjalan di luar sandbox;
   - `disableSkillShellExecution` bernilai `true` dan tidak diubah menjadi `false` di `.claude/settings.local.json`, karena pengaturan lokal mengalahkan pengaturan proyek;
   - `worktree.baseRef` bernilai `"head"`, dan `disableAllHooks` tidak dipakai di pengaturan mana pun;
   - `sandbox.network.strictAllowlist` hanya berlaku dari pengaturan pengguna atau terkelola, dan saat aktif daftar host milik proyek diabaikan. Tanpa itu, host di luar daftar mengikuti mode izin sesi. Laporkan keadaannya dan serahkan pilihannya kepada pengguna.
10. **Status penegakan kontrol (Piagam Bagian 1.10).** Untuk setiap kontrol, laporkan statusnya berdasarkan bukti yang bisa dibaca, bukan asumsi:
   - identitas agent terpisah tanpa hak deploy;
   - tindakan penstabilan yang dapat dipicu tanpa sesi agent (cari `docs/08-operasional/tindakan-penstabilan.md` di proyek);
   - pembatasan akses setiap agent sesuai perannya: daftar tools per agent dan hook `PreToolUse` yang membaca `agent_type` (periksa `hooks/hooks.json` plugin), peta di `main` (`git show refs/heads/main:.claude/hidup-akses.json`; tanpa peta, tugas pembuat belum boleh dimulai), serta hasil uji dengan agent sungguhan menurut CR-002 Bagian 4.6. Tanpa bukti uji itu, laporkan kontrol ini belum aktif;
   - perlindungan branch `main`. Kalau `gh` tersedia, baca pengaturannya dengan perintah GET saja dan laporkan jawabannya apa adanya: `gh api repos/<owner>/<repo>/rules/branches/main`, `gh api repos/<owner>/<repo>/rulesets` beserta isi setiap ruleset, `gh api repos/<owner>/<repo>/actions/permissions`, dan `gh api repos/<owner>/<repo>/actions/policies`. Bandingkan dengan alur agent Bagian G4. Jangan memakai `branches/main/protection`, karena alamat itu untuk proteksi klasik dan bukan sumber isi ruleset. `bypass_actors` hanya tampil bagi akun yang berhak mengubah ruleset: kalau daftar itu tampil di sesi Claude, laporkan sebagai penghambat, karena sesi itu memegang kredensial admin;
   - jalan samping sesi (alur agent Bagian G4): sebutkan semua tool `mcp__*` yang tersedia di sesi ini, termasuk yang hanya dapat ditemukan lewat pencarian tool, semua server MCP dan petunjuk dari server MCP, serta skill, agent, dan command dari luar `.claude/`. Di sesi proyek, tool `mcp__` apa pun, server atau petunjuk MCP apa pun, plugin akun apa pun, dan skill akun apa pun adalah penghambat. Skill dan agent bawaan Claude Code serta skill akun buatan Anthropic (`pdf`, `docx`, `pptx`, dan `xlsx`) bukan penghambat. Awalan `anthropic-skills:` dipakai untuk semua skill yang disinkronkan dari akun, juga buatan sendiri, jadi nama lain dengan awalan itu dicocokkan dengan claude.ai/customize/skills; nama yang asalnya tidak dapat dipastikan dilaporkan apa adanya. Tanyakan kepada pengguna akun GitHub yang terhubung ke Claude, apakah memory dimatikan khusus untuk Claude Code, dan apakah akses ke komputer lokal, Projects, dan `/web-setup` tidak dipakai;
   - hook plugin;
   - pemeriksaan keamanan tools yang sudah terpasang (lihat `tools/registry.md`).
11. **Kesimpulan batas pemakaian.** Nyatakan sampai tahap mana proyek di direktori ini boleh berjalan: butir 3 menjadi syarat sebelum review pertama, butir 6 sebelum tahap 6, serta butir 1 dan 2 sebelum Gerbang 5. Sebutkan juga tingkat syarat siap bangun yang sudah dinyatakan Pemilik Standar untuk repositori ini. Kalau tidak ada catatannya, nyatakan belum siap bangun: hanya uji dengan data palsu yang boleh berjalan.

## Keluaran

Tabel berisi butir pemeriksaan, hasil, dan tindakan yang disarankan. Tindakan pemasangan hanya disarankan, tidak dijalankan, dan setiap pemasangan mengikuti alur Team Enablement serta persetujuan Pemilik.
