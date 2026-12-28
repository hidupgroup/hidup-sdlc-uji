#!/usr/bin/env node
// Checks every commit of a pull request against the ownership map on main and looks for secrets (CR-002 4.4).
// GitHub Actions runs this script from main; the pull request is only read as git objects, never executed.
//
//   node periksa-pr.mjs                                     (in GitHub Actions, from the event file)
//   node periksa-pr.mjs --branch <name> [--head <commit>]   (in a session before the push; a warning, not a proof)
//
// Exit codes: 0 passed, 1 refused, 2 the check itself failed.
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { MAP_FILE, TEAM_PREFIX, describeAccess, isKnownRole, isSessionFile, maintenanceProblems, openProject, ownershipProblems, parseMap, readMap } from '../hooks/access-rules.mjs';
import { MAIN_REF, automaticMerge, changedFiles, isAncestor, resolveObject, runGit } from '../hooks/git.mjs';
import { findSecrets, isSecretFile } from './pindai-rahasia.mjs';

const EXIT = { passed: 0, refused: 1, failed: 2 };
const INTEGRATION = 'integrasi';
// Stands in for a role: the owner changes the files that are closed to every role (CR-002 K7).
const MAINTENANCE = 'jalur pemeliharaan';
const MAINTENANCE_BRANCH = /^pemeliharaan\/[a-z0-9][a-z0-9._-]*$/;
const BRANCH = /^kerja\/([a-z0-9][a-z0-9._-]*)\/([a-z0-9-]+)$/;
// The subject git or GitHub writes for a merge; it names the branch whose work comes in.
const MERGED_BRANCH = /^Merge (?:(?:remote-tracking )?branch '(?:origin\/)?|pull request #\d+ from [\w.-]+\/)(kerja\/[^\s']+)/;
const TRAILER = /^\s*hidup-[\w-]+\s*:/im;
const DELETED_MODE = '000000';
const NESTED_REPOSITORY_MODE = '160000';
const MAX_PROBLEMS = 100;
const SESSION = 'sesi utama';

class Refusal extends Error {}
const refuse = (message) => { throw new Refusal(message); };

/** File names and messages come from the pull request, and GitHub runs commands it finds in a log. */
const forLog = (text) => String(text).replace(/[\p{Cc}\u2028\u2029]/gu, '?').replaceAll('::', ': :').replaceAll('##[', '## [');
const short = (commit) => commit.slice(0, 10);
const list = (root, ...args) => runGit(root, ['rev-list', ...args]).split('\n').filter(Boolean);

function readRequest() {
  const { values } = parseArgs({ options: { branch: { type: 'string' }, head: { type: 'string', default: 'HEAD' } } });
  if (values.branch !== undefined) return { branch: values.branch, head: values.head, inSession: true };
  const { action, sender, repository, pull_request: { head, user } } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (head.repo?.full_name !== repository.full_name) refuse('Pull request dari fork tidak diterima. Kirim branch ke repositori ini.');
  if (!/^[0-9a-f]{40,64}$/.test(head.sha)) throw new Error('SHA pull request tidak dikenal');
  return { branch: head.ref, head: head.sha, action, author: user?.login, sender: sender?.login };
}

function readProjectMap(root) {
  let onMain;
  try {
    onMain = readMap(root);
  } catch (error) {
    refuse(`${MAP_FILE} di branch main tidak sah (${error.message}).`);
  }
  return onMain?.map ?? refuse(`${MAP_FILE} belum ada di branch main.`);
}

/**
 * Only the account that main names as the owner may open a maintenance pull request. An event does not say who
 * pushed the earlier commits, so everything after the opening needs a new pull request, also from the owner.
 */
function requireOwner({ pemilik }, { action, author, sender, inSession }) {
  if (pemilik === null) refuse(`Jalur pemeliharaan tertutup, karena "pemilik" belum diisi di ${MAP_FILE} di branch main.`);
  if (inSession) return;
  const isOwner = (login) => typeof login === 'string' && login.toLowerCase() === pemilik.toLowerCase();
  if (!isOwner(author)) refuse(`Branch pemeliharaan/ hanya untuk pull request yang dibuat akun ${pemilik}. Pull request ini dibuat akun ${author ?? 'yang tidak diketahui'}.`);
  if (action !== 'opened' || !isOwner(sender)) {
    refuse(`Pull request pemeliharaan ini berubah setelah dibuat (event ${action ?? 'tidak diketahui'} oleh akun ${sender ?? 'yang tidak diketahui'}), dan data GitHub tidak menyebut pengirim setiap commit. Periksa semua commit di branch ini, lalu buat pull request baru dari akun ${pemilik}.`);
  }
}

/** A broken map on main stops every later check, including the check of its own repair. */
function requireUsableMap(root, head) {
  const id = resolveObject(root, `${head}:${MAP_FILE}`);
  if (id === null) refuse(`${MAP_FILE} tidak boleh dihapus.`);
  let next;
  try {
    next = parseMap(runGit(root, ['cat-file', 'blob', id]));
  } catch (error) {
    refuse(`${MAP_FILE} di branch ini tidak sah (${error.message}).`);
  }
  if (next.pemilik === null) refuse(`${MAP_FILE} di branch ini tidak menyebut "pemilik".`);
}

function parseBranch(map, branch) {
  if (MAINTENANCE_BRANCH.test(branch)) return { role: MAINTENANCE };
  const [, project, name] = branch.match(BRANCH) ?? [];
  if (name === INTEGRATION) return { project, role: null };
  if (name !== undefined && isKnownRole(map, TEAM_PREFIX + name)) return { project, role: TEAM_PREFIX + name };
  return refuse(`Branch ${branch} tidak dikenal. Pakai kerja/<proyek>/${INTEGRATION}, kerja/<proyek>/<peran>, atau pemeliharaan/<nama>. Nama kerja/<proyek> saja tidak dapat dipakai, karena git menolaknya selama kerja/<proyek>/<peran> ada.`);
}

/** The commits that are not checked: those on main and, before a push of a role, those already handed in. */
function knownCommits(root, { project, role }, inSession) {
  const integration = `refs/remotes/origin/kerja/${project}/${INTEGRATION}`;
  const handedIn = inSession && role !== null && role !== MAINTENANCE && resolveObject(root, integration) !== null;
  return [`^${MAIN_REF}`, ...(handedIn ? [`^${integration}`] : [])];
}

function readCommit(root, id) {
  const [parents, ...message] = runGit(root, ['show', '--no-patch', '--no-show-signature', '--format=%P%n%B', id]).split('\n');
  return { id, parents: parents.split(' ').filter(Boolean), message: message.join('\n') };
}

/** What a commit itself changed; for a merge, only what differs from the result git makes by itself. */
function ownChanges(root, { id, parents }) {
  if (parents.length === 1) return changedFiles(root, parents[0], id);
  const { tree, conflicts } = automaticMerge(root, ...parents);
  const files = changedFiles(root, tree, id);
  const solved = conflicts.filter((path) => !files.some((file) => file.path === path));
  return [...files, ...solved.map((path) => ({ path, mode: DELETED_MODE }))];
}

/** The role whose branch a merge on the integration branch names, or a reason why it cannot be used. */
function mergedRole(root, map, project, { message, parents }) {
  const expected = `Gabungkan dengan "git merge --no-ff origin/kerja/${project}/<peran>" dan jangan mengubah pesannya.`;
  const branch = message.split('\n')[0].match(MERGED_BRANCH)?.[1];
  const [, from, name] = branch?.match(BRANCH) ?? [];
  if (from !== project || !isKnownRole(map, TEAM_PREFIX + name)) return { problem: `penggabungan ini tidak menyebut branch peran. ${expected}` };
  const tip = resolveObject(root, `refs/remotes/origin/${branch}`);
  if (tip === null || !isAncestor(root, parents[1], tip)) return { problem: `commit yang digabungkan tidak ada di branch ${branch} di GitHub. ${expected}` };
  return { role: TEAM_PREFIX + name };
}

/** Every new commit with the role it is checked against; null stands for the main session. */
function assignRoles(root, map, { project, role }, commits, head) {
  if (role !== null) return { roles: new Map([...commits.keys()].map((id) => [id, role])), problems: [] };
  const roles = new Map();
  const problems = [];
  for (const id of list(root, '--first-parent', head, `^${MAIN_REF}`)) {
    roles.set(id, null);
    const commit = commits.get(id);
    if (commit.parents.length !== 2) continue;
    const brought = list(root, commit.parents[1], `^${commit.parents[0]}`, `^${MAIN_REF}`);
    if (brought.length === 0) continue;
    const merged = mergedRole(root, map, project, commit);
    if (merged.problem) problems.push({ commit, role: null, text: merged.problem });
    for (const other of brought) roles.set(other, merged.role);
  }
  return { roles, problems };
}

const linkProblems = (special) => (special.length > 0 ? [`tautan simbolik dan repositori bersarang tidak diterima: ${special.join(', ')}`] : []);

function ownershipOf(root, map, role, files) {
  if (role === MAINTENANCE) {
    const { outside, special } = maintenanceProblems(files);
    return [
      ...(outside.length > 0 ? [`branch pemeliharaan/ hanya boleh berisi .claude/, .github/, CLAUDE.md, dan AGENTS.md, bukan: ${outside.join(', ')}`] : []),
      ...linkProblems(special),
    ];
  }
  if (role === null) {
    const outside = files.filter(({ path }) => !isSessionFile(map, path)).map(({ path }) => path);
    return outside.length === 0 ? [] : [`file ini bukan laporan review atau catatan ${SESSION}. Hasil kerja peran masuk lewat branch peran dan "git merge --no-ff": ${outside.join(', ')}`];
  }
  const { outside, special } = ownershipProblems(map, role, files);
  return [
    ...(outside.length > 0 ? [`di luar wewenang peran ini: ${outside.join(', ')}. Yang boleh diubah: ${describeAccess(map, role) || 'tidak ada'}`] : []),
    ...linkProblems(special),
  ];
}

function secretsOf(root, files, message) {
  const stored = files.filter(({ mode }) => mode !== DELETED_MODE && mode !== NESTED_REPOSITORY_MODE);
  return [
    ...stored.filter(({ path }) => isSecretFile(path)).map(({ path }) => `file rahasia tidak boleh di-commit: ${path}`),
    ...stored.flatMap(({ path, id }) => findSecrets(runGit(root, ['cat-file', 'blob', id])).map(({ rule, line }) => `${rule}: ${path} baris ${line}`)),
    ...findSecrets(message).map(({ rule }) => `${rule}: di pesan commit`),
  ];
}

/** Problems of one commit. `role` is undefined when the merge that brought the commit in is already refused. */
function checkCommit(root, map, commit, role) {
  if (commit.parents.length === 0) return ['commit tanpa induk tidak tersambung ke main'];
  if (commit.parents.length > 2) return ['penggabungan lebih dari dua branch sekaligus tidak dapat diperiksa'];
  const files = ownChanges(root, commit);
  return [
    ...(role === undefined ? [] : ownershipOf(root, map, role, files)),
    ...(TRAILER.test(commit.message) ? ['baris Hidup-* di pesan commit hanya boleh dibuat pemeriksa'] : []),
    ...secretsOf(root, files, commit.message),
  ];
}

function run() {
  const { root } = openProject(process.cwd());
  const request = readRequest();
  const { branch, head: name, inSession = false } = request;
  const map = readProjectMap(root);
  const target = parseBranch(map, branch);
  if (target.role === MAINTENANCE) requireOwner(map, request);
  const head = resolveObject(root, `${name}^{commit}`);
  if (head === null) throw new Error(`commit ${name} tidak ditemukan`);

  const commits = new Map(list(root, '--reverse', head, ...knownCommits(root, target, inSession)).map((id) => [id, readCommit(root, id)]));
  const { roles, problems } = assignRoles(root, map, target, commits, head);
  if (roles.size !== commits.size) throw new Error(`${commits.size - roles.size} commit tidak terpetakan ke peran`);
  for (const commit of commits.values()) {
    const role = roles.get(commit.id);
    problems.push(...checkCommit(root, map, commit, role).map((text) => ({ commit, role, text })));
  }
  if (problems.length > 0) {
    const lines = problems.slice(0, MAX_PROBLEMS).map(({ commit, role, text }) => `- ${short(commit.id)} (${role ?? SESSION}): ${text}`);
    if (problems.length > MAX_PROBLEMS) lines.push(`- dan ${problems.length - MAX_PROBLEMS} masalah lain`);
    refuse(`${problems.length} masalah di ${commits.size} commit.\n${lines.map(forLog).join('\n')}\nMenghapus isinya di commit berikutnya tidak cukup. Buat ulang branch tanpa commit itu; rahasia yang sudah terkirim dianggap bocor dan harus diganti.`);
  }
  if (target.role === MAINTENANCE) {
    requireUsableMap(root, head);
    const account = inSession ? ` Akun pembuat pull request baru diperiksa di GitHub dan harus ${map.pemilik}.` : '';
    return `Lolos: ${commits.size} commit pemeliharaan diperiksa, hanya berisi file terlindungi dan tanpa rahasia yang dikenali.${account}`;
  }
  return `Lolos: ${commits.size} commit diperiksa terhadap peta di main, tanpa file di luar wewenang dan tanpa rahasia yang dikenali.`;
}

try {
  console.log(run());
} catch (error) {
  const refused = error instanceof Refusal;
  const [first, ...rest] = error.message.split('\n');
  console.log([`${refused ? 'DITOLAK' : 'GAGAL'}: ${forLog(first)}`, ...rest.map(forLog)].join('\n'));
  process.exitCode = refused ? EXIT.refused : EXIT.failed;
}
