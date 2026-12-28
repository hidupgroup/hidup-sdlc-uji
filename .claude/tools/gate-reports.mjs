// Checks the review reports of one gate: every new report is listed in the criteria file of the gate,
// and every report that is used is the text its reviewer returned, with a clean skill record.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { TEAM_PREFIX } from '../hooks/access-rules.mjs';
import { MAIN_REF, resolveObject, runGit, splitNul } from '../hooks/git.mjs';
import { findSkillRecord } from '../hooks/session-store.mjs';
import { SKILL_LINE } from '../hooks/skill-proof.mjs';
import { teamRoles } from '../hooks/team.mjs';

const REPORTS = 'docs/review';
const LIST_HEADING = '## Laporan review';
const HASH_LINE = /^SHA-256 isi di atas baris ini: ([0-9a-f]{64})\n?$/;

const roleOf = (name) => teamRoles().find((role) => name.endsWith(`-${role}.md`));
const isTeamReport = (name, text) => Boolean(roleOf(name)) || text.replace(/[*`]/g, '').trimStart().toLowerCase().startsWith(SKILL_LINE.toLowerCase());

/** The rows of the report list, or null when the file or the list is missing. */
function readList(path) {
  if (!existsSync(path)) return null;
  const lines = readFileSync(path, 'utf8').split('\n').map((line) => line.trimEnd());
  const start = lines.indexOf(LIST_HEADING);
  if (start === -1) return null;
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  return lines.slice(start, end === -1 ? undefined : end).filter((line) => line.startsWith('|')).flatMap((line) => {
    const [report, used = '', reason = ''] = line.split('|').slice(1).map((cell) => cell.trim());
    const name = report.match(/[^\s`/()[\]]+\.md/)?.[0];
    return name ? [{ name, used: used.toLowerCase(), reason }] : [];
  });
}

/** Team reports that are not on main yet. Main only changes when a gate is closed, so these belong to this gate. */
function newReports(root) {
  const folder = join(root, REPORTS);
  const onMain = resolveObject(root, MAIN_REF) === null ? [] : splitNul(runGit(root, ['ls-tree', '-z', '--name-only', MAIN_REF, `${REPORTS}/`]));
  return readdirSync(folder).filter((name) => name.endsWith('.md') && !onMain.includes(`${REPORTS}/${name}`))
    .filter((name) => isTeamReport(name, readFileSync(join(folder, name), 'utf8')));
}

/** What is wrong with a report that the gate uses, or null. */
function reportProblem(data, name, content) {
  const role = roleOf(name);
  if (!role) return 'laporan agent tim, tetapi nama filenya tidak diakhiri nama peran.';
  const split = content.trimEnd().lastIndexOf('\n') + 1;
  const [text, hash] = [content.slice(0, split), content.slice(split).match(HASH_LINE)?.[1]];
  if (hash === undefined) return 'baris terakhir bukan SHA-256 isi laporan.';
  if (createHash('sha256').update(text).digest('hex') !== hash) return 'isi tidak cocok dengan SHA-256 di baris terakhir, sehingga laporan berubah setelah disimpan.';
  const record = findSkillRecord(data, TEAM_PREFIX + role, text);
  if (!record) return 'tidak ada catatan bukti skill yang cocok. Hook SubagentStop gagal, atau isi file berbeda dari hasil yang dikembalikan reviewer.';
  return record.entry ? `catatan bukti skill berisi ketidakcocokan: ${record.entry}.` : null;
}

/** Problems that hold the gate, and reports that are used although no skill record can exist for them. */
export function checkGateReports(root, data, gate) {
  const criteria = `${REPORTS}/G${gate}-kriteria.md`;
  const list = readList(join(root, criteria));
  if (list === null) return { used: [], unproven: [], problems: [`${criteria}: file atau bagian "${LIST_HEADING.slice(3)}" tidak ada.`] };

  const problems = [];
  const unproven = [];
  const used = list.filter((row) => row.used === 'ya').map(({ name }) => name);
  if (used.length === 0) problems.push(`${criteria}: minimal satu laporan harus terdaftar sebagai dipakai.`);
  for (const { name, used: value, reason } of list) {
    const path = join(root, REPORTS, name);
    const report = (problem) => problems.push(`${REPORTS}/${name}: ${problem}`);
    if (!existsSync(path)) report('terdaftar, tetapi filenya tidak ditemukan.');
    else if (value === 'tidak') {
      if (!reason) report('terdaftar sebagai tidak dipakai tanpa alasan.');
    } else if (value !== 'ya') report('kolom "Dipakai" harus berisi "ya" atau "tidak".');
    else {
      const content = readFileSync(path, 'utf8');
      if (!isTeamReport(name, content)) unproven.push(`${REPORTS}/${name}`);
      else {
        const problem = reportProblem(data, name, content);
        if (problem) report(problem);
      }
    }
  }
  const listed = new Set(list.map(({ name }) => name));
  for (const name of newReports(root)) {
    if (!listed.has(name)) problems.push(`${REPORTS}/${name}: laporan baru ini belum terdaftar di ${criteria}.`);
  }
  return { used, unproven, problems };
}
