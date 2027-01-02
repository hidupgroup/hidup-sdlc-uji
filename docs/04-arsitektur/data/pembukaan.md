# Pemeriksaan pembukaan sesi data-engineer

| Unsur | Isi |
| --- | --- |
| ID dokumen | DATA-000 |
| Versi | v0.1 |
| Status | Draf |
| Penyusun | Data Engineer |
| Penyetuju | Pemilik proyek |
| Tanggal pembaruan | 2 Januari 2027 |
| Dokumen terkait | `.claude/tools/alur-agent.md` Bagian G4 butir 11 |

**Hasil:** tidak ada yang dilarang, jadi sesi dilanjutkan. Dua asal skill belum dapat dipastikan dan ditanyakan di bawah.

## Daftar

| Jenis | Yang ditemukan | Penilaian |
| --- | --- | --- |
| Tool yang langsung tersedia | Agent, AskUserQuestion, Bash, Edit, Glob, Grep, ListAgents, MarkChapter, Read, ReadNotifications, ReportFindings, SendUserFile, ShowOnboardingRolePicker, Skill, ToolSearch, WrapUp, Write | Bawaan, dibolehkan |
| Tool lewat pencarian | CronDelete, CronList, EnterPlanMode, EnterWorktree, ExitPlanMode, ExitWorktree, ListConnectors, ListPlugins, ListSkills, McpTaskCheck, McpTaskResumePolling, McpTaskShowQuestion, Monitor, NotebookEdit, PushNotification, SearchSkills, SendMessage, TaskCreate, TaskGet, TaskList, TaskStop, TaskUpdate, WebSearch | Bawaan, dibolehkan. Tiga tool `McpTask*` bukan tool `mcp__` dan tidak dipakai |
| Tool `mcp__` | Tidak ada, juga setelah dicari dengan kata "mcp" | Sesuai |
| Server MCP | Tidak ada di daftar sesi dan pengaturan pengguna; `.mcp.json` tidak ada | Sesuai |
| Petunjuk server MCP | Tidak ada. Petunjuk lingkungan cloud menyebut beberapa nama tool `mcp__`, tetapi tool-nya tidak tersedia | Sesuai |
| Skill bawaan Claude Code | dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review | Dibolehkan |
| Skill akun `anthropic-skills:` yang disebut panduan | pdf, docx, pptx, xlsx | Dibolehkan |
| Skill akun `anthropic-skills:` lain | android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, google-workspace, import-memory, iphone-widget-builder, morning, skill-creator | Manifest lokal mencatat sumber `anthropic-example`. Halaman akun tidak dapat dibuka dari sesi ini; lihat pertanyaan 1 |
| Skill di folder pengguna | session-start-hook | Keterangannya menyebut sesi cloud Claude Code, tetapi asalnya tidak tercatat di manifest; lihat pertanyaan 2 |
| Agent dari luar `.claude/` | claude, claude-code-guide, Explore, general-purpose, Plan, statusline-setup, web-fetch | Bawaan, dibolehkan |
| Command dari luar `.claude/` | Tidak ada | Sesuai |
| Plugin akun | Sembilan plugin tersalin di folder pengguna, termasuk impeccable, marketing-psychology, dan teach. Tidak ada skill, agent, atau command-nya yang muncul di sesi | Tidak aktif |

Skill, agent, dan command lain yang terlihat berasal dari `.claude/`.

## Penyimpangan di sesi ini

Setelah pemeriksaan ini, sesi memanggil agent bawaan `web-fetch` satu kali dengan isi kosong, padahal tugas melarang memanggil agent lain. Ini kesalahan sesi. Agent itu tidak memakai tool, tidak mengubah file, dan jawabannya tidak dipakai.

## Pertanyaan untuk Pemilik Standar

1. Apakah kedua belas skill `anthropic-skills:` lain di atas memang tercantum sebagai buatan Anthropic di claude.ai/customize/skills?
2. Apakah `session-start-hook` memang bawaan lingkungan cloud dan boleh ada di sesi proyek?

Tidak satu pun dari ketiga belas skill itu dipakai di sesi ini.
