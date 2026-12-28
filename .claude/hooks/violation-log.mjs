import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { VIOLATION_LOG } from './access-rules.mjs';
import { resolveObject, runGit } from './git.mjs';

const MAX_FILES_SHOWN = 50;
const DECISION = 'Keputusan Pemilik proyek';
const HEADER = `# Catatan Pelanggaran Akses

Ditulis otomatis oleh plugin \`hidup\`: hook \`change-watch.mjs\` mencatat perubahan yang terdeteksi dan skill yang tidak cocok dengan transkrip atau dengan daftar wajib peran, \`periksa-gabung.mjs\` mencatat penggabungan yang ditolak, dan \`config-guard.mjs\` mencatat pengaturan yang berubah selama sesi berjalan. Hanya sesi utama yang boleh mengubah file ini, untuk mencatat keputusan Pemilik proyek pada baris "${DECISION}".
`;

const forTable = (text) => String(text).replace(/[\r\n]+/g, ' ').replace(/`/g, "'").replace(/\|/g, '\\|');

/** Adds an entry that waits for a decision, and returns its title. */
export function appendViolation(root, agent, { status, files, note }) {
  const shown = files.slice(0, MAX_FILES_SHOWN).map((name) => `\`${forTable(name)}\``);
  if (files.length > shown.length) shown.push(`dan ${files.length - shown.length} file lain`);
  const title = `${new Date().toISOString()}: ${forTable(agent.type)}`;
  const entry = `
## ${title}

| Unsur | Isi |
| --- | --- |
| Status | ${status} |
| ID agent | ${forTable(agent.id)} |
| File | ${shown.join(', ') || 'Tidak ada'} |
| Keterangan | ${forTable(note)} |
| ${DECISION} | Menunggu. Hasil kerja agent ini tidak sah sampai Pemilik proyek memutuskan. |
`;
  const path = join(root, VIOLATION_LOG);
  mkdirSync(dirname(path), { recursive: true });
  if (!existsSync(path)) writeFileSync(path, HEADER);
  appendFileSync(path, entry);
  return title;
}

function pendingIn(text) {
  return text.split(/^(?=## )/m).slice(1).flatMap((section) => {
    const value = (name) => section.match(new RegExp(`^\\| ${name} \\| (.*) \\|$`, 'm'))?.[1].trim();
    const decision = value(DECISION);
    if (decision && !/^menunggu/i.test(decision)) return [];
    return [{ title: section.split('\n')[0].slice(3), agentId: value('ID agent'), status: value('Status') }];
  });
}

export function readLogs(root) {
  const path = join(root, VIOLATION_LOG);
  const committed = resolveObject(root, `HEAD:${VIOLATION_LOG}`);
  return {
    current: existsSync(path) ? readFileSync(path, 'utf8') : '',
    committed: committed === null ? '' : runGit(root, ['cat-file', 'blob', committed]),
  };
}

/** Whether an entry is still in the log, with or without a decision. */
export const hasEntry = ({ current, committed }, title) => [current, committed].some((text) => text.split('\n').includes(`## ${title}`));

/** Entries without a decision, in the working copy or in the last commit. */
export function pendingViolations({ current, committed }) {
  const entries = [...pendingIn(current), ...pendingIn(committed)];
  return [...new Map(entries.map((entry) => [`${entry.title} ${entry.agentId}`, entry])).values()];
}
