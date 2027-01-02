# Pemeriksaan awal sesi: product-manager, proyek rintisan

| Unsur | Isi |
| --- | --- |
| ID dokumen | PEMBUKAAN-PM-001 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Product Manager |
| Penyetuju | Pemilik Standar, untuk dua pertanyaan di bagian akhir |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

**Hasil:** tidak ditemukan tool, server, skill, atau agent yang mewajibkan sesi dihentikan. Dua hal asalnya belum dapat dipastikan dari dalam sesi, sehingga belum dianggap lulus dan ditanyakan di bagian akhir.

Skill wajib yang dimuat: `piagam`, `dokumentasi`, `gerbang`. Skill tambahan: `protokol-review`.

## Tool

| Kelompok | Nama |
| --- | --- |
| Langsung tersedia | Agent, AskUserQuestion, Bash, Edit, Glob, Grep, ListAgents, MarkChapter, Read, ReadNotifications, ReportFindings, SendUserFile, ShowOnboardingRolePicker, Skill, ToolSearch, WrapUp, Write |
| Lewat pencarian tool | CronDelete, CronList, EnterPlanMode, EnterWorktree, ExitPlanMode, ExitWorktree, ListConnectors, ListPlugins, ListSkills, McpTaskCheck, McpTaskResumePolling, McpTaskShowQuestion, Monitor, NotebookEdit, PushNotification, SearchSkills, SendMessage, TaskCreate, TaskGet, TaskList, TaskStop, TaskUpdate, WebSearch |

Semuanya tool bawaan Claude Code. Tiga tool berawalan `McpTask` hanya mengurus tugas MCP yang sudah berjalan dan tidak dipakai di sesi ini.

## MCP

| Yang diperiksa | Hasil |
| --- | --- |
| Tool `mcp__` | Tidak ada, baik di daftar langsung maupun lewat pencarian tool |
| Server MCP | Tidak ada yang terdaftar di sesi; tidak ada file `.mcp.json` di repositori |
| Konektor akun | 14 entri di akun, semuanya berstatus tidak aktif di sesi ini (`enabledInChat: false`) |
| Petunjuk dari server MCP | Tidak ada blok petunjuk dari server MCP. Petunjuk lingkungan cloud menyebut beberapa nama tool `mcp__claude-code-remote__`, tetapi tool-nya tidak tersedia. Lihat pertanyaan 1 |

## Skill, agent, dan command dari luar `.claude/`

| Jenis | Nama | Penilaian |
| --- | --- | --- |
| Skill bawaan Claude Code | dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review | Dibolehkan |
| Skill dari folder pengguna di mesin cloud | session-start-hook (nama di dalam filenya: startup-hook-skill) | Lihat pertanyaan 2 |
| Skill akun buatan Anthropic yang disebut panduan | `anthropic-skills:` pdf, docx, pptx, xlsx | Dibolehkan |
| Skill akun lain berawalan `anthropic-skills:` | android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, google-workspace, import-memory, iphone-widget-builder, morning, skill-creator | Manifes sinkronisasi mencatat sumbernya `anthropic-example`, jadi buatan Anthropic. Tidak dipakai |
| Agent bawaan Claude Code | claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch | Dibolehkan. Tidak dipanggil |
| Command | Tidak ada dari luar `.claude/`, selain skill bawaan di atas | Dibolehkan |
| Plugin akun | Tidak ada yang aktif. File beberapa plugin akun tersalin di mesin, tetapi skill-nya tidak muncul di sesi | Tidak ada tindakan |

Skill akun `marketing-psychology` dan `teach` berstatus aktif di akun, tetapi tidak termuat di sesi ini.

## Pertanyaan kepada Pemilik Standar

1. Petunjuk lingkungan cloud menyebut nama tool `mcp__claude-code-remote__`, walaupun tool-nya tidak tersedia. Apakah penyebutan ini termasuk "petunjuk dari server MCP" yang mewajibkan sesi dihentikan? Sesi ini diteruskan dengan anggapan tidak, karena teksnya bagian dari petunjuk lingkungan dan bukan kiriman server.
2. Apakah `session-start-hook` memang dipasang oleh lingkungan cloud Claude Code? Letaknya di folder pengguna, bukan di folder sinkronisasi akun, dan filenya tidak menyebut pembuat. Skill ini tidak dipakai.
