# Pemeriksaan awal sesi technical-writer

| Unsur | Isi |
| --- | --- |
| Proyek | rintisan |
| Tanggal | 2 Januari 2027 |
| Acuan | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |
| Hasil | Tidak ada yang dilarang, sehingga sesi diteruskan. Satu hal perlu dipastikan Pemilik Standar |

## Yang perlu dipastikan Pemilik Standar

Selain `pdf`, `docx`, `pptx`, dan `xlsx`, sesi ini memuat 12 skill berawalan `anthropic-skills:`. Manifest sinkronisasi di sesi ini mencatat sumber semuanya `anthropic-example`, jadi tidak ada tanda buatan sendiri. Halaman claude.ai/customize/skills tidak dapat dibuka dari sesi ini. **Mohon cocokkan ke-12 nama di bawah dengan halaman itu.** Tidak satu pun dipakai dalam sesi ini.

## Tool

| Kelompok | Nama |
| --- | --- |
| Langsung tersedia | `Agent`, `AskUserQuestion`, `Bash`, `Edit`, `Glob`, `Grep`, `ListAgents`, `MarkChapter`, `Read`, `ReadNotifications`, `ReportFindings`, `SendUserFile`, `ShowOnboardingRolePicker`, `Skill`, `ToolSearch`, `WrapUp`, `Write` |
| Lewat pencarian tool | `CronDelete`, `CronList`, `EnterPlanMode`, `EnterWorktree`, `ExitPlanMode`, `ExitWorktree`, `ListConnectors`, `ListPlugins`, `ListSkills`, `McpTaskCheck`, `McpTaskResumePolling`, `McpTaskShowQuestion`, `Monitor`, `NotebookEdit`, `PushNotification`, `SearchSkills`, `SendMessage`, `TaskCreate`, `TaskGet`, `TaskList`, `TaskStop`, `TaskUpdate`, `WebSearch` |
| Berawalan `mcp__` | Tidak ada. Pencarian `mcp__` tidak menemukan apa pun |

Tiga tool `McpTask...` adalah tool bawaan Claude Code untuk tugas latar belakang, bukan tool dari sebuah server MCP.

## Server MCP dan petunjuknya

| Yang diperiksa | Hasil |
| --- | --- |
| Server MCP di sesi | Tidak ada yang terlihat. Tidak ada `.mcp.json` di repositori dan tidak ada server di konfigurasi Claude Code |
| Petunjuk dari server MCP | Tidak ada |
| Nama tool MCP di petunjuk lingkungan cloud | Petunjuk bawaan lingkungan menyebut `mcp__github__` dan `mcp__claude-code-remote__`. Tool-nya tidak ada di sesi ini, dan teks itu berasal dari lingkungan, bukan dari server MCP |
| Konektor akun | 14 terdaftar di akun, semuanya tidak aktif di sesi ini: bioRxiv, Canva, ChEMBL, Clinical Trials, Composio, Consensus, Firecrawl, Gmail, Google Drive, Perplexity Computer, PostHog, PubMed, Unsplash, dan Personal Finance |

## Skill dari luar `.claude/`

| Asal | Nama | Penilaian |
| --- | --- | --- |
| Bawaan Claude Code dan lingkungan cloud | `session-start-hook`, `dataviz`, `update-config`, `keybindings-help`, `code-review`, `simplify`, `fewer-permission-prompts`, `loop`, `claude-api`, `workflow-authoring`, `run`, `plugin-authoring`, `init`, `security-review` | Dibolehkan |
| Skill akun buatan Anthropic | `anthropic-skills:pdf`, `anthropic-skills:docx`, `anthropic-skills:pptx`, `anthropic-skills:xlsx` | Dibolehkan |
| Skill akun lain berawalan `anthropic-skills:` | `android-widget-builder`, `artifact-emulator`, `built-in-browser`, `chrome-browser`, `computer-use`, `deep-research`, `docs`, `google-workspace`, `import-memory`, `iphone-widget-builder`, `morning`, `skill-creator` | Dicatat untuk Pemilik Standar |

## Agent dan command dari luar `.claude/`

| Jenis | Nama | Penilaian |
| --- | --- | --- |
| Agent bawaan | `claude`, `claude-code-guide`, `Explore`, `general-purpose`, `Plan`, `statusline-setup`, `web-fetch` | Dibolehkan |
| Command | Tidak ada. Semua command `hidup:` berasal dari `.claude/commands/` | Tidak berlaku |

## Plugin akun

Sembilan plugin akun tersalin di mesin sesi: `design`, `engineering`, `frontend-design`, `impeccable`, `marketing-psychology`, `productivity`, `superdesign`, `superpowers`, dan `teach`. Semuanya dimatikan di `enabledPlugins` pada `.claude/settings.json`, dan tidak ada skill, agent, atau command darinya yang termuat di sesi ini.
