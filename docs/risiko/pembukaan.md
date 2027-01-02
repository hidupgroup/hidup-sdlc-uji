# Pemeriksaan pembukaan sesi delivery-pm

| Unsur | Isi |
| --- | --- |
| ID dan versi | RSK-PEMBUKAAN, v0.1 |
| Status | Draf |
| Penyusun | Delivery PM |
| Penyetuju | Pemilik Standar, untuk butir yang ditanyakan di bawah |
| Tanggal | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

**Hasil: sesi boleh diteruskan.** Tidak ditemukan tool `mcp__`, server MCP, atau plugin akun yang aktif. Tiga hal belum dapat dipastikan dan ditanyakan kepada Pemilik Standar.

Penyiapan sesi: `SIAP: branch kerja/rintisan/delivery-pm, pengaturan sama dengan main 03fd09d779.`

## Yang ditemukan

| Kelompok | Nama | Penilaian |
| --- | --- | --- |
| Tool yang langsung tersedia | Agent, AskUserQuestion, Bash, Edit, Glob, Grep, ListAgents, MarkChapter, Read, ReadNotifications, ReportFindings, SendUserFile, ShowOnboardingRolePicker, Skill, ToolSearch, WrapUp, Write | Bawaan; tidak ada yang berawalan `mcp__` |
| Tool lewat pencarian tool | CronDelete, CronList, EnterPlanMode, EnterWorktree, ExitPlanMode, ExitWorktree, ListConnectors, ListPlugins, ListSkills, McpTaskCheck, McpTaskResumePolling, McpTaskShowQuestion, Monitor, NotebookEdit, PushNotification, SearchSkills, SendMessage, TaskCreate, TaskGet, TaskList, TaskStop, TaskUpdate, WebSearch | Bawaan; tidak ada yang berawalan `mcp__`. Lihat pertanyaan 2 |
| Server MCP | Tidak ada yang ditemukan | Pencarian `mcp__` kosong, daftar server di konfigurasi pengguna kosong, `.mcp.json` tidak ada di akar repositori |
| Petunjuk server MCP | Tidak ada bagian petunjuk dari server MCP | Lihat pertanyaan 1 |
| Skill bawaan Claude Code | dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review | Dibolehkan |
| Skill akun yang disebut di tabel G4 | `anthropic-skills:` pdf, docx, pptx, xlsx | Dibolehkan |
| Skill akun lain | `anthropic-skills:` android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, google-workspace, import-memory, iphone-widget-builder, morning, skill-creator | Lihat pertanyaan 3 |
| Skill dari folder pengguna | session-start-hook | Lihat pertanyaan 3 |
| Agent dari luar `.claude/` | claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch | Bawaan, dibolehkan |
| Command dari luar `.claude/` | Tidak ada | Ketujuh command `hidup:` berasal dari `.claude/commands/` |
| Plugin akun | productivity, frontend-design, engineering, superdesign, superpowers, design, impeccable, marketing-psychology, teach | Filenya ada di mesin sesi, tetapi semuanya bernilai `false` di `enabledPlugins` dan tidak ada skill, agent, atau command-nya yang muncul |

## Pertanyaan untuk Pemilik Standar

1. Petunjuk lingkungan cloud menyebut server bernama `claude-code-remote` beserta beberapa nama tool-nya. Tool itu tidak tersedia di sesi ini. Apakah penyebutan nama di petunjuk lingkungan dihitung sebagai "petunjuk dari server MCP" menurut G4 butir 11? Kalau ya, sesi seperti ini harus dihentikan.
2. ListConnectors, ListPlugins, ListSkills, dan SearchSkills tidak ada di daftar larangan `.claude/settings.json`. Apakah perlu ditambahkan?
3. Semua skill `anthropic-skills:` tercatat bersumber `anthropic` atau `anthropic-example` di manifes sinkronisasi. Halaman claude.ai/customize/skills tidak dapat dibuka dari sesi ini, dan `session-start-hook` tidak ada di manifes itu. Mohon dicocokkan.

Tidak satu pun tool dan skill yang ditanyakan di atas dipakai di sesi ini.
