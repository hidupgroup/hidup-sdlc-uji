# Pembukaan sesi: ux-researcher-designer, proyek rintisan

| Unsur | Isi |
| --- | --- |
| ID dokumen | UX-PEMBUKAAN-001 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | UX Researcher & Designer |
| Penyetuju | Pemilik proyek |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

**Hasil: tidak ada yang dilarang, sesi diteruskan.** Ada satu catatan untuk Pemilik Standar di bagian terakhir.

## Tool

| Kelompok | Nama |
| --- | --- |
| Langsung tersedia | Agent, AskUserQuestion, Bash, Edit, Glob, Grep, ListAgents, MarkChapter, Read, ReadNotifications, ReportFindings, SendUserFile, ShowOnboardingRolePicker, Skill, ToolSearch, WrapUp, Write |
| Hanya lewat pencarian tool | CronDelete, CronList, EnterPlanMode, EnterWorktree, ExitPlanMode, ExitWorktree, ListConnectors, ListPlugins, ListSkills, McpTaskCheck, McpTaskResumePolling, McpTaskShowQuestion, Monitor, NotebookEdit, PushNotification, SearchSkills, SendMessage, TaskCreate, TaskGet, TaskList, TaskStop, TaskUpdate, WebSearch |
| Tool `mcp__` | Tidak ada. Pencarian tool dengan kata "mcp" hanya menemukan tiga tool bawaan `McpTask...` dan `ListConnectors` |

## Server MCP dan petunjuknya

| Yang diperiksa | Hasil |
| --- | --- |
| Server MCP di pengaturan pengguna | Kosong |
| `.mcp.json` di repositori | Tidak ada |
| Konektor akun | 14 terdaftar di akun, dan semuanya `enabledInChat: false` (tidak dimuat di sesi ini) |
| Petunjuk dari server MCP | Tidak ada |

## Skill, agent, dan command dari luar `.claude/`

| Jenis | Nama | Penilaian |
| --- | --- | --- |
| Skill bawaan Claude Code atau lingkungan cloud | session-start-hook, dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review | Dibolehkan |
| Skill akun yang disebut di tabel G4 | `anthropic-skills:` pdf, docx, pptx, xlsx | Dibolehkan |
| Skill akun lain berawalan `anthropic-skills:` | android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, google-workspace, import-memory, iphone-widget-builder, morning, skill-creator | Dibolehkan. Manifes sinkronisasi di sesi ini mencatat sumber semuanya `anthropic-example`, bukan buatan sendiri |
| Agent bawaan Claude Code | claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch | Dibolehkan |
| Plugin akun | 9 plugin tersinkron: productivity, frontend-design, engineering, superdesign, superpowers, design, impeccable, marketing-psychology, teach | Semuanya dimatikan di `enabledPlugins`. Tidak ada skill, agent, atau command-nya yang muncul di sesi |
| Command dari luar `.claude/` | Tidak ada selain skill di atas | Dibolehkan |

Skill, agent, dan command lain (17 agent tim, 7 skill tim, dan 7 command `hidup:`) berasal dari `.claude/`.

## Catatan untuk Pemilik Standar

Petunjuk bawaan lingkungan cloud menyebut beberapa nama tool `mcp__claude-code-remote__...`, tetapi tool itu tidak tersedia di sesi ini. Petunjuk itu datang dari lingkungan cloud, bukan dari server MCP, sehingga sesi tidak dihentikan. Mohon dipastikan bahwa penilaian ini benar.

Asal skill `anthropic-skills:` dinilai dari manifes di sesi, belum dicocokkan dengan claude.ai/customize/skills karena halaman itu hanya dapat dibuka pemilik akun.
