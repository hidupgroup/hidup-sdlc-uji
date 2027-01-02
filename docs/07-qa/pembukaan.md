# Pembukaan Sesi QA Engineer: Rintisan

| Unsur | Isi |
| --- | --- |
| ID dokumen | QA-RTS-001 |
| Versi | v0.1 |
| Status | Draf |
| Agent penyusun | QA Engineer |
| Penyetuju | Pemilik proyek (belum disetujui) |
| Tanggal pembaruan terakhir | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

**Hasil: sesi boleh diteruskan.** Tidak ada tool `mcp__`, server MCP, atau plugin akun yang aktif. Dua hal di bagian akhir perlu dinilai Pemilik Standar.

## Tool

| Kelompok | Nama |
| --- | --- |
| Langsung tersedia | Agent, AskUserQuestion, Bash, Edit, Glob, Grep, ListAgents, MarkChapter, Read, ReadNotifications, ReportFindings, SendUserFile, ShowOnboardingRolePicker, Skill, ToolSearch, WrapUp, Write |
| Lewat pencarian tool | CronDelete, CronList, EnterPlanMode, EnterWorktree, ExitPlanMode, ExitWorktree, ListConnectors, ListPlugins, ListSkills, McpTaskCheck, McpTaskResumePolling, McpTaskShowQuestion, Monitor, NotebookEdit, PushNotification, SearchSkills, SendMessage, TaskCreate, TaskGet, TaskList, TaskStop, TaskUpdate, WebSearch |

Tiga tool `McpTask...` adalah bawaan Claude Code untuk tugas MCP di latar belakang. Namanya tidak berawalan `mcp__`, dan tidak ada server yang dapat dipakainya.

## MCP dan plugin

| Yang diperiksa | Hasil | Bukti |
| --- | --- | --- |
| Tool `mcp__` | Tidak ada | Daftar tool sesi dan satu pencarian tool dengan kata "mcp" |
| Server MCP | Tidak ada yang terlihat | Tidak ada `.mcp.json` di repositori dan folder pengguna; `allowedMcpServers` kosong |
| Konektor akun | Semuanya mati di sesi ini | `ListConnectors`: `enabledInChat` bernilai `false` di setiap baris |
| Petunjuk dari server MCP | Tidak ada | Lihat catatan 1 |
| Plugin akun | Tidak ada yang aktif | `ListPlugins` kosong; tidak ada skill, agent, atau command plugin di daftar sesi |

## Skill, agent, dan command dari luar `.claude/`

| Asal | Nama | Penilaian |
| --- | --- | --- |
| Skill bawaan Claude Code | dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review | Dibolehkan |
| Skill di folder pengguna lingkungan cloud | session-start-hook | Lihat catatan 2 |
| Skill akun `anthropic-skills:` | pdf, docx, pptx, xlsx | Dibolehkan |
| Skill akun `anthropic-skills:` lainnya | android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, google-workspace, import-memory, iphone-widget-builder, morning, skill-creator | Buatan Anthropic: manifest skill di sesi mencatat pembuat `anthropic-example` untuk semuanya |
| Agent bawaan Claude Code | claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch | Dibolehkan; tidak dipanggil di sesi ini |
| Command | Tidak ada | Tujuh command `hidup:` berasal dari `.claude/commands/` |

## Catatan untuk Pemilik Standar

1. Petunjuk lingkungan cloud menyebut beberapa tool dari `claude-code-remote`, misalnya `add_repo`. Petunjuk itu berasal dari lingkungan sesi, bukan blok petunjuk sebuah server, dan tool-nya tidak tersedia. Apakah penyebutan seperti ini perlu baris tersendiri di tabel G4 butir 11?
2. `session-start-hook` tidak tercatat di manifest skill akun dan isinya tentang sesi cloud Claude Code. Kemungkinan besar skill ini bawaan lingkungan cloud, tetapi asalnya tidak dapat dibuktikan dari dalam sesi. Skill ini tidak dipakai. Apakah skill ini dapat dicatat sebagai bawaan?
