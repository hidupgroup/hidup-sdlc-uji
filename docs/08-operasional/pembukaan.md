# Pembukaan sesi devops-sre, proyek rintisan

Skill dimuat: piagam, standar-kode, gerbang

| Unsur | Isi |
| --- | --- |
| ID dokumen | OPS-001 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | DevOps/SRE |
| Penyetuju | Pemilik Standar, untuk pertanyaan di bagian akhir |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

**Hasil: sesi diteruskan.** Tidak ada tool `mcp__`, server MCP, atau petunjuk server MCP di sesi ini. Dua belas skill akun belum dapat dinyatakan lulus dan ditanyakan di bagian akhir. Tidak satu pun dari dua belas skill itu dipakai.

## Tool

| Kelompok | Nama | Penilaian |
| --- | --- | --- |
| Langsung tersedia | Agent, AskUserQuestion, Bash, Edit, Glob, Grep, ListAgents, MarkChapter, Read, ReadNotifications, ReportFindings, SendUserFile, ShowOnboardingRolePicker, Skill, ToolSearch, WrapUp, Write | Bawaan |
| Lewat pencarian tool | CronDelete, CronList, EnterPlanMode, EnterWorktree, ExitPlanMode, ExitWorktree, ListConnectors, ListPlugins, ListSkills, McpTaskCheck, McpTaskResumePolling, McpTaskShowQuestion, Monitor, NotebookEdit, PushNotification, SearchSkills, SendMessage, TaskCreate, TaskGet, TaskList, TaskStop, TaskUpdate, WebSearch | Bawaan. Tiga tool `McpTask...` mengurus tugas MCP di latar belakang, bukan tool dari server MCP |

WebFetch tidak tersedia langsung di sesi ini, hanya lewat agent bawaan `web-fetch`.

## Server MCP dan petunjuknya

| Yang diperiksa | Hasil |
| --- | --- |
| Pencarian tool dengan kata "mcp" | Tidak ada nama berawalan `mcp__` |
| `.mcp.json` di repositori dan server MCP di pengaturan pengguna | Tidak ada |
| Petunjuk dari server MCP | Tidak ada |
| Konektor akun | 14 tercatat di akun; semuanya tidak aktif di sesi ini (`enabledInChat: false`) |
| Komputer lokal | Tidak ada yang terhubung |

Petunjuk bawaan lingkungan cloud menyebut beberapa tool server `claude-code-remote`, misalnya `add_repo`. Tool itu dicari dengan nama lengkapnya dan tidak ditemukan. Sebutan itu berasal dari petunjuk lingkungan, bukan dari server MCP.

## Skill dari luar `.claude/`

| Nama | Asal | Penilaian |
| --- | --- | --- |
| dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review | Bawaan Claude Code | Dibolehkan |
| session-start-hook (`startup-hook-skill`) | Folder skill pengguna yang disiapkan lingkungan cloud | Dicatat; lihat pertanyaan 2 |
| `anthropic-skills:` pdf, docx, pptx, xlsx | Akun, buatan Anthropic | Dibolehkan |
| `anthropic-skills:` android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, google-workspace, import-memory, iphone-widget-builder, morning, skill-creator | Akun. Daftar lokalnya menyebut sumber `anthropic-example` | Belum dapat dipastikan; lihat pertanyaan 1 |

## Agent dan command dari luar `.claude/`

| Jenis | Nama | Penilaian |
| --- | --- | --- |
| Agent | claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch | Bawaan, dibolehkan |
| Command | Tidak ada. Semua command `hidup:` berasal dari `.claude/commands/` | Dibolehkan |

## Plugin akun

Sembilan plugin akun tersalin ke lingkungan ini, termasuk `impeccable`, `marketing-psychology`, dan `teach`; enam lainnya hanya tercatat dengan kode. Tidak ada skill, agent, atau command dari plugin tersebut yang muncul di sesi, dan daftar plugin aktif kosong. Pengaturan proyek mematikan 22 plugin per nama.

## Pertanyaan untuk Pemilik Standar

1. Apakah dua belas skill akun di atas buatan Anthropic menurut halaman claude.ai/customize/skills? Sesi ini tidak dapat membuka halaman itu. Skill yang tidak diperlukan sebaiknya dimatikan di halaman yang sama.
2. Apakah `session-start-hook` boleh dianggap bawaan Claude Code? Skill ini disiapkan lingkungan cloud, bukan akun.
