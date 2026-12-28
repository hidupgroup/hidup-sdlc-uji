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
6. **Git.** Jalankan `git --version`; `periksa-gabung.mjs` membutuhkan git 2.38 atau yang lebih baru. Laporkan apakah direktori kerja adalah repositori git, branch apa yang aktif (pekerjaan proyek berjalan di branch integrasi `kerja/<nama-proyek>`, bukan di `main`), dan apakah `.gitignore` memuat `.claude/worktrees/`.
7. **Skill dapat dimuat agent.** Panggil satu agent, misalnya `delivery-pm`, dengan baris pertama prompt `MODE: REVIEW` dan tugas: "Muat semua skill wajib peranmu, lalu sebutkan siapa siaga utama dalam rantai siaga menurut skill piagam." Jawaban yang benar sama dengan isi baris "Siaga utama" di skill itu; baca sendiri untuk mencocokkannya.
8. **Node.js.** Jalankan `command -v node && node --version`. Hook pembatasan akses membutuhkan Node.js 20.12 atau yang lebih baru di `PATH` yang dipakai Claude Code. Kalau Node.js tidak tersedia, laporkan sebagai penghambat di baris pertama tabel: semua `Write`, `Edit`, `Bash`, dan pemanggilan agent akan terblokir, termasuk oleh sesi utama. Kalau versinya lebih lama, laporkan juga, karena hook dapat gagal dan memblokir pekerjaan. Sarankan pemasangan atau pemutakhiran, tetapi jangan menjalankannya.
9. **Sandbox dan pengaturan proyek.** Bandingkan `.claude/settings.json` proyek dengan `.claude/skills/dokumentasi/templates/settings.json`, lalu laporkan setiap perbedaan:
   - `sandbox.enabled` dan `sandbox.failIfUnavailable` bernilai `true`, dan `sandbox.allowUnsandboxedCommands` bernilai `false`, supaya perintah yang gagal tidak dijalankan ulang di luar sandbox;
   - `sandbox.excludedCommands` kosong di pengaturan proyek, lokal, dan pengguna, karena perintah di daftar itu berjalan di luar sandbox;
   - `disableSkillShellExecution` bernilai `true` dan tidak diubah menjadi `false` di `.claude/settings.local.json`, karena pengaturan lokal mengalahkan pengaturan proyek;
   - `worktree.baseRef` bernilai `"head"`, dan `disableAllHooks` tidak dipakai di pengaturan mana pun;
   - `sandbox.network.strictAllowlist` hanya berlaku dari pengaturan pengguna atau terkelola, dan saat aktif daftar host milik proyek diabaikan. Tanpa itu, host di luar daftar mengikuti mode izin sesi. Laporkan keadaannya dan serahkan pilihannya kepada pengguna.
10. **Status penegakan kontrol (Piagam Bagian 1.10).** Untuk setiap kontrol, laporkan statusnya berdasarkan bukti yang bisa dibaca, bukan asumsi:
   - identitas agent terpisah tanpa hak deploy;
   - tindakan penstabilan yang dapat dipicu tanpa sesi agent (cari `docs/08-operasional/tindakan-penstabilan.md` di proyek);
   - pembatasan akses setiap agent sesuai perannya: daftar tools per agent dan hook `PreToolUse` yang membaca `agent_type` (periksa `hooks/hooks.json` plugin), peta di `main` (`git show refs/heads/main:.claude/hidup-akses.json`; tanpa peta, agent mode kerja ditolak), sandbox proyek, serta hasil uji dengan agent sungguhan menurut CR-002 Bagian 4.4. Tanpa bukti uji itu, laporkan kontrol ini belum aktif;
   - perlindungan branch `main` (jalankan `gh api repos/<owner>/<repo>/branches/main/protection` apabila `gh` tersedia, dan laporkan jawabannya apa adanya);
   - hook plugin;
   - pemeriksaan keamanan tools yang sudah terpasang (lihat `tools/registry.md`).
11. **Kesimpulan batas pemakaian.** Nyatakan sampai tahap mana proyek di direktori ini boleh berjalan: butir 3 menjadi syarat sebelum review pertama, butir 6 sebelum tahap 6, serta butir 1 dan 2 sebelum Gerbang 5.

## Keluaran

Tabel berisi butir pemeriksaan, hasil, dan tindakan yang disarankan. Tindakan pemasangan hanya disarankan, tidak dijalankan, dan setiap pemasangan mengikuti alur Team Enablement serta persetujuan Pemilik.
