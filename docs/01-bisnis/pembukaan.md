# Pemeriksaan pembuka sesi business-analyst

| Unsur | Isi |
| --- | --- |
| ID dokumen | BA-RINTISAN-00 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | `business-analyst` |
| Penyetuju | Pemilik proyek (belum ditetapkan) |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

Skill dimuat: `piagam`, `tingkat-proyek`, `dokumentasi`

**Hasil: sesi boleh diteruskan.** Tidak ditemukan tool `mcp__`, server MCP, atau plugin akun di sesi ini. Dua hal di bagian akhir perlu dijawab Pemilik Standar.

## Tool

| Kelompok | Nama | Penilaian |
| --- | --- | --- |
| Langsung tersedia | `Agent`, `AskUserQuestion`, `Bash`, `Edit`, `Glob`, `Grep`, `ListAgents`, `MarkChapter`, `Read`, `ReadNotifications`, `ReportFindings`, `SendUserFile`, `ShowOnboardingRolePicker`, `Skill`, `ToolSearch`, `WrapUp`, `Write` | Bawaan Claude Code, dibolehkan |
| Lewat pencarian tool | `CronDelete`, `CronList`, `EnterPlanMode`, `EnterWorktree`, `ExitPlanMode`, `ExitWorktree`, `ListConnectors`, `ListPlugins`, `ListSkills`, `McpTaskCheck`, `McpTaskResumePolling`, `McpTaskShowQuestion`, `Monitor`, `NotebookEdit`, `PushNotification`, `SearchSkills`, `SendMessage`, `TaskCreate`, `TaskGet`, `TaskList`, `TaskStop`, `TaskUpdate`, `WebSearch` | Bawaan Claude Code, dibolehkan. Tiga tool `McpTask...` bukan tool dari server MCP (namanya tidak berawalan `mcp__`) dan tidak dipakai |

## Server MCP dan petunjuknya

| Yang diperiksa | Hasil |
| --- | --- |
| Tool `mcp__` | Tidak ada, juga setelah dicari dengan kata "mcp" |
| Server MCP | Tidak ada di pengaturan Claude Code sesi ini, dan `.mcp.json` tidak ada di repositori |
| Petunjuk dari server MCP | Tidak ada. Petunjuk lingkungan cloud menyebut beberapa nama tool `mcp__claude-code-remote__...`, tetapi tool itu tidak tersedia (lihat pertanyaan 1) |
| Konektor akun | Ada 14 di akun, dan tidak satu pun dimuat di sesi ini (`enabledInChat: false`) |
| Komputer lokal | Tidak ada yang terhubung |

## Skill, agent, dan command dari luar `.claude/`

| Jenis | Nama | Penilaian |
| --- | --- | --- |
| Skill bawaan Claude Code | `dataviz`, `update-config`, `keybindings-help`, `code-review`, `simplify`, `fewer-permission-prompts`, `loop`, `claude-api`, `workflow-authoring`, `run`, `plugin-authoring`, `init`, `security-review` | Dibolehkan |
| Skill di folder pengguna lingkungan cloud | `session-start-hook` | Asalnya belum pasti (lihat pertanyaan 2). Tidak dipakai |
| Skill akun yang disebut di panduan | `anthropic-skills:` `pdf`, `docx`, `pptx`, `xlsx` | Dibolehkan |
| Skill akun lain berawalan `anthropic-skills:` | `android-widget-builder`, `artifact-emulator`, `built-in-browser`, `chrome-browser`, `computer-use`, `deep-research`, `docs`, `google-workspace`, `import-memory`, `iphone-widget-builder`, `morning`, `skill-creator` | Dibolehkan: daftar sinkronisasi di sesi ini mencatat sumber semuanya `anthropic-example`. Tidak dipakai |
| Agent bawaan Claude Code | `claude`, `claude-code-guide`, `Explore`, `general-purpose`, `Plan`, `statusline-setup`, `web-fetch` | Dibolehkan, tidak dipanggil |
| Plugin akun | Tidak ada yang aktif | Sesuai aturan |
| Command | Tidak ada. Semua command `hidup:` berasal dari `.claude/commands/` | Sesuai aturan |

Dua skill lain, `marketing-psychology` dan `teach`, aktif di akun tetapi tidak dimuat di sesi ini, karena dimatikan di `.claude/settings.json`.

## Pertanyaan untuk Pemilik Standar

1. Petunjuk lingkungan cloud menyebut tool `mcp__claude-code-remote__...`, padahal tool-nya tidak ada. Apakah penyebutan seperti ini cukup dicatat, atau sesi harus dihentikan?
2. Apakah `session-start-hook` memang bawaan lingkungan cloud Claude Code? Skill ini tidak ada di daftar skill akun maupun di `.claude/`.
