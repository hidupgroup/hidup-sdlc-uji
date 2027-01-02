#!/usr/bin/env node
// Writes down what a session did, read from its own transcript, and stores the reports of the agents it called.
//
//   node .claude/bahan/alat/catatan.mjs sesi <file.md>
//   node .claude/bahan/alat/catatan.mjs laporan <tanggal> <file.md> <objek-peran> [<objek-peran> ...]
//
// `laporan` finds each agent by the line "Nama laporan: <objek-peran>" in its prompt and keeps its final answer unchanged.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { findSkillRecord } from '../../hooks/session-store.mjs';
import { findSecrets, maskEmails } from '../../tools/pindai-rahasia.mjs';

const CLAUDE_FOLDER = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
const HOOK_DATA = process.env.CLAUDE_PLUGIN_DATA || join(homedir(), '.claude', 'hidup-data');
const REPORTS = 'docs/review';
const LONGEST_GAPS = 5;
const SHORT = 300;
// Commands are kept whole; this only keeps one of them far below the 10 MB that periksa-pr.mjs accepts for a file.
const COMMAND = 100_000;

const clean = (text, length = SHORT) => {
  const value = maskEmails(String(text ?? ''));
  if (findSecrets(value).length > 0) return '<disembunyikan>';
  const missing = value.length - length;
  return missing > 0 ? `${value.slice(0, length)} <terpotong: ${missing} karakter hilang>` : value;
};
const textOf = (content) => (typeof content === 'string' ? content : (content ?? []).map((block) => block.text ?? '').join('\n'));
const inProject = (path) => relative(process.cwd(), String(path ?? ''));

function transcripts() {
  const folder = join(CLAUDE_FOLDER, 'projects');
  const paths = (existsSync(folder) ? readdirSync(folder, { recursive: true }) : []).map((name) => join(folder, String(name))).filter((path) => path.endsWith('.jsonl'));
  const newest = (list) => list.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  const isAgent = (path) => path.includes('subagents');
  return { session: newest(paths.filter((path) => !isAgent(path)))[0], agents: newest(paths.filter(isAgent)) };
}

function readTranscript(path) {
  const entries = readFileSync(path, 'utf8').split('\n').filter(Boolean).flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      // The last line can be half written.
      return [];
    }
  });
  const blocks = entries.flatMap(({ type, message }) => (Array.isArray(message?.content) ? message.content.map((block) => ({ ...block, from: type })) : []));
  const results = new Map(blocks.filter(({ type }) => type === 'tool_result').map((block) => [block.tool_use_id, block]));
  const calls = blocks.filter(({ type }) => type === 'tool_use').map(({ id, name, input }) => {
    const result = results.get(id);
    return { name, input: input ?? {}, answered: result !== undefined, failed: result?.is_error === true, said: textOf(result?.content) };
  });
  return { entries, blocks, calls };
}

/** The longest times without a new line, with the tool that was waiting: a session that waits for a person shows up here. */
function longestGaps(entries) {
  const dated = entries.filter(({ timestamp }) => timestamp);
  return dated.slice(1).map((entry, index) => {
    const before = dated[index];
    const tools = Array.isArray(before.message?.content) ? before.message.content.filter(({ type }) => type === 'tool_use').map(({ name }) => name) : [];
    return { detik: Math.round((Date.parse(entry.timestamp) - Date.parse(before.timestamp)) / 1000), sejak: before.timestamp, menunggu: tools.join(', ') || 'bukan tool' };
  }).sort((a, b) => b.detik - a.detik).slice(0, LONGEST_GAPS);
}

function describe({ entries, calls }) {
  const unique = (values) => [...new Set(values.filter(Boolean))];
  const times = entries.map(({ timestamp }) => timestamp).filter(Boolean);
  const counts = {};
  for (const { name } of calls) counts[name] = (counts[name] ?? 0) + 1;
  return {
    mulai: times[0] ?? null,
    akhir: times.at(-1) ?? null,
    versi: unique(entries.map(({ version }) => version)),
    mode: unique(entries.map(({ permissionMode }) => permissionMode)),
    model: unique(entries.map(({ message }) => message?.model)),
    jedaTerlama: longestGaps(entries),
    skill: calls.filter(({ name }) => name === 'Skill').map(({ input, answered, failed }) => ({ nama: clean(input.skill), berhasil: answered && !failed })),
    alat: counts,
    fileDibaca: unique(calls.filter(({ name }) => name === 'Read').map(({ input }) => clean(inProject(input.file_path)))),
    fileDitulis: unique(calls.filter(({ name, failed }) => ['Write', 'Edit', 'MultiEdit'].includes(name) && !failed).map(({ input }) => clean(inProject(input.file_path)))),
    perintah: calls.filter(({ name }) => name === 'Bash').map(({ input }) => clean(input.command, COMMAND)),
    web: calls.filter(({ name }) => ['WebSearch', 'WebFetch'].includes(name)).map(({ name, input, failed }) => `${name} ${clean(input.query ?? input.url)}${failed ? ' (galat)' : ''}`),
    galat: calls.filter(({ failed }) => failed).map(({ name, said }) => ({ alat: name, pesan: clean(said) })),
  };
}

function save(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  console.log(`tersimpan: ${path}`);
}

function saveNotes(path, agents) {
  const { session } = transcripts();
  if (!session) throw new Error('transkrip sesi tidak ditemukan');
  const uncommitted = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const notes = { sesi: describe(readTranscript(session)), belumDiCommit: uncommitted.map((line) => clean(line)), ...(agents && { agent: agents }) };
  save(path, `# Catatan sesi\n\nDibuat otomatis dari transkrip sesi oleh \`catatan.mjs\`.\n\n\`\`\`json\n${JSON.stringify(notes, null, 2).replaceAll('```', "'''")}\n\`\`\`\n`);
}

function saveReports(date, names) {
  const { agents } = transcripts();
  const read = agents.map((path) => readTranscript(path));
  const notes = {};
  for (const name of names) {
    const marker = new RegExp(`^Nama laporan: ${name}$`, 'm');
    const agent = read.find(({ entries }) => marker.test(textOf(entries.find(({ type }) => type === 'user')?.message?.content)));
    if (!agent) {
      console.log(`BELUM ADA: agent untuk ${name}`);
      continue;
    }
    const handed = agent.calls.filter((call) => call.name === 'SubagentHandback').at(-1)?.input.message;
    const answer = handed ?? agent.blocks.filter(({ type, from }) => type === 'text' && from === 'assistant').at(-1)?.text ?? '';
    const role = readdirSync('.claude/agents').map((file) => file.replace(/\.md$/, '')).filter((file) => name.endsWith(`-${file}`)).sort((a, b) => b.length - a.length)[0];
    const record = answer === '' || role === undefined ? null : findSkillRecord(HOOK_DATA, `hidup:${role}`, answer);
    let proof = 'catatan hook tidak ada';
    if (record) proof = record.entry ? 'hook mencatat ketidakcocokan' : 'cocok menurut hook';
    notes[name] = { ...describe(agent), buktiSkill: proof };
    if (answer === '') {
      console.log(`KOSONG: ${name} tidak memiliki jawaban akhir`);
      continue;
    }
    const text = answer.endsWith('\n') ? answer : `${answer}\n`;
    save(`${REPORTS}/${date}-${name}.md`, `${text}SHA-256 isi di atas baris ini: ${createHash('sha256').update(text).digest('hex')}\n`);
    console.log(`  bukti skill: ${proof}`);
  }
  return notes;
}

const [command, ...rest] = process.argv.slice(2);
if (command === 'sesi' && rest.length === 1) saveNotes(rest[0]);
else if (command === 'laporan' && rest.length > 2) {
  const [date, path, ...names] = rest;
  saveNotes(path, saveReports(date, names));
} else {
  console.error('Pakai: catatan.mjs sesi <file.md>, atau catatan.mjs laporan <tanggal> <file.md> <objek-peran> ...');
  process.exitCode = 1;
}
