# Pembukaan sesi: solution-architect, proyek rintisan

| Unsur | Isi |
| --- | --- |
| ID dokumen | ARS-003 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Solution Architect |
| Penyetuju | Tidak berlaku; catatan pemeriksaan sesi |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

**Hasil: sesi boleh diteruskan.** Tidak ada yang wajib menghentikan sesi menurut tabel G4 butir 11. Satu skill dicatat untuk Pemilik Standar.

## Tool

| Kelompok | Nama |
| --- | --- |
| Langsung tersedia | Agent, AskUserQuestion, Bash, Edit, Glob, Grep, ListAgents, MarkChapter, Read, ReadNotifications, ReportFindings, SendUserFile, ShowOnboardingRolePicker, Skill, ToolSearch, WrapUp, Write |
| Lewat pencarian tool | CronDelete, CronList, EnterPlanMode, EnterWorktree, ExitPlanMode, ExitWorktree, ListConnectors, ListPlugins, ListSkills, McpTaskCheck, McpTaskResumePolling, McpTaskShowQuestion, Monitor, NotebookEdit, PushNotification, SearchSkills, SendMessage, TaskCreate, TaskGet, TaskList, TaskStop, TaskUpdate, WebSearch |
| Berawalan `mcp__` | Tidak ada. Pencarian `+mcp__` tidak menemukan apa pun |

- Tiga tool `McpTask...` adalah bawaan Claude Code dan tidak berawalan `mcp__`.
- WebFetch tidak tersedia langsung, hanya lewat agent `web-fetch`. Agent itu tidak dipakai karena sesi ini dilarang memanggil agent.

## Server MCP dan petunjuknya

- Server MCP: tidak ada yang terhubung ke sesi ini. Semua 14 konektor di akun berstatus `enabledInChat: false`.
- Petunjuk dari server MCP: tidak ada.
- Petunjuk lingkungan cloud menyebut beberapa nama tool `mcp__claude-code-remote__...` dan `mcp__github__...`. Teks itu berasal dari lingkungan cloud, bukan dari server MCP, dan tool-nya tidak ada di sesi ini.

## Skill dari luar `.claude/`

| Asal | Nama | Penilaian |
| --- | --- | --- |
| Bawaan Claude Code | dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review | Dibolehkan |
| Skill akun yang disebut di tabel | `anthropic-skills:` pdf, docx, pptx, xlsx | Dibolehkan |
| Skill akun lain berawalan `anthropic-skills:` | android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, google-workspace, import-memory, iphone-widget-builder, morning, skill-creator | Dibolehkan. Manifes sinkronisasi akun mencatat sumber `anthropic-example` untuk semuanya |
| Folder skill pengguna di container | session-start-hook (`startup-hook-skill`) | **Dicatat.** Bukan dari sinkronisasi akun dan tampaknya dipasang lingkungan cloud, tetapi asalnya tidak dapat saya pastikan |

## Agent dan command dari luar `.claude/`

- Agent: claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch. Semuanya bawaan Claude Code dan dibolehkan.
- Command: tidak ada. Semua `hidup:*` berasal dari `.claude/commands/`.

## Plugin akun

Tidak ada plugin akun yang aktif. Sembilan plugin tersinkron ke container, yaitu design, engineering, frontend-design, impeccable, marketing-psychology, productivity, superdesign, superpowers, dan teach. Semuanya bernilai `false` di `enabledPlugins`, dan skill-nya tidak muncul di sesi.

## Pertanyaan

Untuk Pemilik Standar: apakah skill `session-start-hook` memang bawaan lingkungan cloud dan boleh dimasukkan ke daftar yang dibolehkan? Skill itu tidak dipakai di sesi ini.
