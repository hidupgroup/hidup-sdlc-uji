#!/usr/bin/env node
// Checks every commit of a pull request against the ownership map on main and looks for secrets (CR-002 4.4).
// GitHub Actions runs this script from main; the pull request is only read as git objects, never executed.
//
//   node periksa-pr.mjs --gitleaks <program>                (in GitHub Actions, from the event file)
//   node periksa-pr.mjs --branch <name> [--head <commit>]   (in a session before the push; a warning, not a proof)
//
// Exit codes: 0 passed, 1 refused, 2 the check itself failed.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parseArgs } from 'node:util';
import { MAP_FILE, TEAM_PREFIX, describeAccess, isKnownRole, isMaintenanceFile, isSessionFile, linksIn, openProject, ownershipProblems, parseMap, readMap } from '../hooks/access-rules.mjs';
import { MAIN_REF, REMOTE_MAIN_REF, automaticMerge, blobSizes, changedFiles, isAncestor, readBlob, resolveObject, runGit } from '../hooks/git.mjs';
import { GRADLE_WRAPPERS, isArchive, isOfficialGradleWrapper, isUnreadable, openGitleaks } from './gitleaks.mjs';
import { findSecrets, hasEmail, isSecretFile, maskEmails } from './pindai-rahasia.mjs';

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
// Git LFS keeps the content outside git, where this check cannot read it.
const LFS_POINTER = /^version https?:\/\/(?:git-lfs\.github\.com|hawser\.github\.com|git-media\.io)\//;
// The wrapper downloads and starts what this file names, so its address counts as much as the wrapper itself.
const GRADLE_SETTINGS = 'gradle-wrapper.properties';
const GRADLE_SOURCE = 'https://services.gradle.org/distributions/';
const LFS_FILTER = /^(?!\s*#).*\sfilter=lfs(?:\s|$)/m;
const MAX_PROBLEMS = 100;
// Limits with a clear message, so that a large pull request is refused instead of running into the time limit.
const MAX_COMMITS = 500;
const MAX_FILES = 5000;
const MAX_FILE_MEGABYTES = 10;
const MAX_TOTAL_MEGABYTES = 200;
const MEGABYTE = 1024 * 1024;
const IN_STAGES = 'Kirim hasilnya bertahap menurut alur agent Bagian G2.';
const SESSION = 'sesi utama';

class Refusal extends Error {}
const refuse = (message) => { throw new Refusal(message); };

/** File names and messages come from the pull request, and GitHub runs commands it finds in a log. */
const forLog = (text) => maskEmails(String(text)).replace(/[\p{Cc}\u2028\u2029]/gu, '?').replaceAll('::', ': :').replaceAll('##[', '## [');
const short = (commit) => commit.slice(0, 10);
const list = (root, ...args) => runGit(root, ['rev-list', ...args]).split('\n').filter(Boolean);

function readRequest() {
  const { values } = parseArgs({ options: { branch: { type: 'string' }, head: { type: 'string', default: 'HEAD' }, gitleaks: { type: 'string' } } });
  const { gitleaks } = values;
  if (values.branch !== undefined) return { branch: values.branch, head: values.head, gitleaks, inSession: true };
  // A workflow that lost the option would stay green without the scan, so it fails instead (CR-002 K11, K82).
  if (!gitleaks) throw new Error('pemeriksaan di GitHub wajib memakai --gitleaks. Samakan .github/workflows/pemeriksaan-hidup.yml di main dengan rilis plugin');
  const { action, sender, repository, pull_request: { head, user } } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (head.repo?.full_name !== repository.full_name) refuse('Pull request dari fork tidak diterima. Kirim branch ke repositori ini.');
  if (!/^[0-9a-f]{40,64}$/.test(head.sha)) throw new Error('SHA pull request tidak dikenal');
  return { branch: head.ref, head: head.sha, gitleaks, action, author: user?.login, sender: sender?.login };
}

/** A session can hold an older main than GitHub, and the map and the list of new commits both depend on it. */
function requireCurrentMain(root) {
  const update = 'Jalankan "git fetch origin main:main" (di branch main: "git pull --ff-only"), lalu ulangi.';
  if (resolveObject(root, MAIN_REF) === null) throw new Error(`branch main belum ada di sesi ini. ${update}`);
  if (resolveObject(root, REMOTE_MAIN_REF) !== null && !isAncestor(root, REMOTE_MAIN_REF, MAIN_REF)) refuse(`Branch main di sesi ini tertinggal dari origin/main. ${update}`);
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

const isAccount = (login, name) => typeof login === 'string' && login.toLowerCase() === name.toLowerCase();

/**
 * For a pull request of the owner, GitHub asks for no approval of a code owner, and the approval of the agent account
 * is enough (CR-002 SD-001). So work comes in under the agent account.
 */
function refuseOwner({ pemilik }, { author, inSession }) {
  if (inSession) return;
  if (pemilik === null) refuse(`Pembuat pull request tidak dapat diperiksa, karena "pemilik" belum diisi di ${MAP_FILE} di branch main.`);
  if (typeof author !== 'string') refuse('Pull request ini dibuat akun yang tidak diketahui. Buat ulang dengan akun agent.');
  if (isAccount(author, pemilik)) refuse(`Pull request dari kerja/ tidak boleh dibuat akun ${pemilik}, karena GitHub lalu tidak menagih persetujuan akun itu. Tutup pull request ini dan minta sesi utama membuatnya dengan akun agent.`);
}

/**
 * Only the account that main names as the owner may open a maintenance pull request. An event does not say who
 * pushed the earlier commits, so everything after the opening needs a new pull request, also from the owner.
 */
function requireOwner({ pemilik }, { action, author, sender, inSession }) {
  if (pemilik === null) refuse(`Jalur pemeliharaan tertutup, karena "pemilik" belum diisi di ${MAP_FILE} di branch main.`);
  if (inSession) return;
  if (!isAccount(author, pemilik)) refuse(`Branch pemeliharaan/ hanya untuk pull request yang dibuat akun ${pemilik}. Pull request ini dibuat akun ${author ?? 'yang tidak diketahui'}.`);
  if (action !== 'opened' || !isAccount(sender, pemilik)) {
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

function linkProblems(files) {
  const links = linksIn(files);
  return links.length > 0 ? [`tautan simbolik dan repositori bersarang tidak diterima: ${links.join(', ')}`] : [];
}

function ownershipOf(root, map, role, files) {
  if (role === MAINTENANCE) {
    const outside = files.filter(({ path }) => !isMaintenanceFile(path)).map(({ path }) => path);
    return outside.length === 0 ? [] : [`branch pemeliharaan/ hanya boleh berisi .claude/, .github/, CLAUDE.md, dan AGENTS.md, bukan: ${outside.join(', ')}`];
  }
  if (role === null) {
    const outside = files.filter(({ path }) => !isSessionFile(map, path)).map(({ path }) => path);
    return outside.length === 0 ? [] : [`file ini bukan laporan review atau catatan ${SESSION}. Hasil kerja peran masuk lewat branch peran dan "git merge --no-ff": ${outside.join(', ')}`];
  }
  const { outside } = ownershipProblems(map, role, files);
  return outside.length === 0 ? [] : [`di luar wewenang peran ini: ${outside.join(', ')}. Yang boleh diubah: ${describeAccess(map, role) || 'tidak ada'}`];
}

const isStored = ({ mode }) => mode !== DELETED_MODE && mode !== NESTED_REPOSITORY_MODE;
const isAttributes = (path) => path.split('/').at(-1).toLowerCase() === '.gitattributes';

function contentProblems(path, bytes) {
  const text = bytes.toString('utf8');
  return [
    ...(LFS_POINTER.test(text) ? [`${path} adalah penunjuk Git LFS. Isinya tidak ada di git dan tidak dapat diperiksa; simpan file aslinya atau letakkan di luar repositori`] : []),
    ...(isAttributes(path) && LFS_FILTER.test(text) ? [`${path} mengaktifkan Git LFS, yang tidak diterima`] : []),
    ...findSecrets(text).map(({ rule, line }) => `${rule}: ${path} baris ${line}`),
  ];
}

const isGradleWrapper = (path) => basename(path) === basename(GRADLE_WRAPPERS[0]);

/** Whether the settings of the Gradle wrapper use the official address and lock what is downloaded. */
function isOfficialGradleSource(text) {
  // Escaped letters and continued lines could hide a second address from this simple reading.
  if (/\\(?:u|\r|\n)/.test(text)) return false;
  const values = (key) => [...text.matchAll(new RegExp(`^[ \\t\\f]*${key}[ \\t\\f]*[=: \\t\\f][ \\t\\f]*(.*)$`, 'gm'))].map(([, value]) => value.trim().replace(/\\(.)/g, '$1'));
  const addresses = values('distributionUrl');
  return addresses.length > 0 && addresses.every((address) => address.startsWith(GRADLE_SOURCE))
    && values('distributionSha256Sum').some((sum) => /^[0-9a-f]{64}$/i.test(sum));
}

function archiveProblems(path, bytes) {
  if (isOfficialGradleWrapper(path, bytes)) return [];
  if (isGradleWrapper(path) && !GRADLE_WRAPPERS.includes(path)) return [`${path} hanya diterima di ${GRADLE_WRAPPERS.join(' atau ')}`];
  if (isGradleWrapper(path)) return [`${path} tidak cocok dengan daftar checksum resmi Gradle. Buat ulang dengan rilis stabil Gradle; rilis yang lebih baru daripada daftar itu menunggu pembaruan standar`];
  return [`${path} adalah arsip, dan isinya tidak dapat diperiksa. Simpan file di dalamnya satu per satu atau letakkan di luar repositori`];
}

/** Problems in the content of the files and the message; what can be read also goes to Gitleaks. */
function secretsOf(root, files, commit, { gitleaks, toRead }) {
  const stored = files.filter(isStored);
  const problems = stored.flatMap(({ path, id, size }) => {
    if (size > MAX_FILE_MEGABYTES * MEGABYTE) return [`${path} berukuran ${Math.ceil(size / MEGABYTE)} MB, lebih besar dari batas ${MAX_FILE_MEGABYTES} MB per file`];
    const bytes = readBlob(root, id);
    // Other archives are only refused together with Gitleaks: that is part of its conditions (CR-002 K10 G, K11).
    if (isGradleWrapper(path) || (gitleaks !== null && isArchive(path, bytes))) return archiveProblems(path, bytes);
    if (basename(path) === GRADLE_SETTINGS && !isOfficialGradleSource(bytes.toString('latin1'))) toRead.gradle.add(path);
    if (isArchive(path, bytes) || isUnreadable(path, bytes)) toRead.unread.add(path);
    else if (hasEmail(bytes.toString('utf8'))) toRead.email.add(`${path} (commit ${short(commit.id)})`);
    gitleaks?.add({ commit, path }, path, bytes);
    return contentProblems(path, bytes);
  });
  if (hasEmail(commit.message)) toRead.email.add(`pesan commit ${short(commit.id)}`);
  if (stored.some(({ path }) => hasEmail(path))) toRead.email.add(`nama file di commit ${short(commit.id)}`);
  gitleaks?.add({ commit, path: null }, 'pesan.txt', commit.message);
  return [
    ...stored.filter(({ path }) => isSecretFile(path)).map(({ path }) => `file rahasia tidak boleh di-commit: ${path}`),
    ...problems,
    ...findSecrets(commit.message).map(({ rule }) => `${rule}: di pesan commit`),
  ];
}

const gitleaksProblems = (gitleaks, roles) => (gitleaks?.findings() ?? []).map(({ source: { commit, path }, rule, line }) => ({
  commit, role: roles.get(commit.id), text: `Gitleaks ${rule}: ${path === null ? 'di pesan commit' : `${path} baris ${line}`}`,
}));

function naming(reason, paths) {
  const names = [...paths].sort();
  if (names.length === 0) return '';
  return ` ${reason}, periksa sendiri: ${names.slice(0, MAX_PROBLEMS).join(', ')}${names.length > MAX_PROBLEMS ? `, dan ${names.length - MAX_PROBLEMS} lainnya` : ''}.`;
}

/** Says whether Gitleaks ran, so a workflow that lost the option can be recognized, and what a person has to read. */
const scannedWith = ({ gitleaks, toRead }) => [
  gitleaks === null ? 'Gitleaks tidak dijalankan.' : `Gitleaks memindai ${gitleaks.count()} isi.`,
  naming('Isi file ini tidak terbaca pemindai', toRead.unread),
  naming('Ada alamat email yang mungkin milik orang', toRead.email),
  toRead.email.size === 0 ? '' : ' Kalau belum di-push, jangan push sebelum Pemilik proyek memutuskan.',
  naming('Alamat unduhan Gradle di file ini bukan alamat resmi atau tanpa distributionSha256Sum', toRead.gradle),
].join('');

/** Problems of one commit. `role` is undefined when the merge that brought the commit in is already refused. */
function checkCommit(root, map, commit, role, files, scan) {
  if (commit.parents.length === 0) return ['commit tanpa induk tidak tersambung ke main'];
  if (commit.parents.length > 2) return ['penggabungan lebih dari dua branch sekaligus tidak dapat diperiksa'];
  return [
    ...linkProblems(files),
    ...(role === undefined ? [] : ownershipOf(root, map, role, files)),
    ...(TRAILER.test(commit.message) ? ['baris Hidup-* di pesan commit hanya boleh dibuat pemeriksa'] : []),
    ...secretsOf(root, files, commit, scan),
  ];
}

/** Reads a commit list only when it is short enough to check. */
function readCommits(root, target, head, inSession) {
  const ids = list(root, '--reverse', head, ...knownCommits(root, target, inSession));
  if (ids.length > MAX_COMMITS) refuse(`Pull request ini berisi ${ids.length} commit, lebih banyak dari batas ${MAX_COMMITS}. ${IN_STAGES}`);
  return new Map(ids.map((id) => [id, readCommit(root, id)]));
}

function withSizes(root, files) {
  const sizes = blobSizes(root, files.filter(isStored).map(({ id }) => id));
  return files.map((file) => ({ ...file, size: isStored(file) ? sizes.shift() : 0 }));
}

/** What every commit changed itself. Commits that are refused for their parents have nothing to compare with. */
function readChanges(root, commits) {
  const changes = new Map();
  let count = 0;
  let bytes = 0;
  for (const commit of commits.values()) {
    const files = [1, 2].includes(commit.parents.length) ? ownChanges(root, commit) : [];
    count += files.length;
    if (count > MAX_FILES) refuse(`Pull request ini mengubah lebih dari ${MAX_FILES} file, dihitung per commit. ${IN_STAGES}`);
    const sized = withSizes(root, files);
    bytes += sized.reduce((sum, { size }) => sum + size, 0);
    if (bytes > MAX_TOTAL_MEGABYTES * MEGABYTE) refuse(`Isi file di pull request ini lebih dari ${MAX_TOTAL_MEGABYTES} MB, dihitung per commit. ${IN_STAGES}`);
    changes.set(commit.id, sized);
  }
  return changes;
}

function checkCommits(root, map, commits, changes, roles, scan) {
  const problems = [...commits.values()].flatMap((commit) => {
    const role = roles.get(commit.id);
    return checkCommit(root, map, commit, role, changes.get(commit.id), scan).map((text) => ({ commit, role, text }));
  });
  return [...problems, ...gitleaksProblems(scan.gitleaks, roles)];
}

function run() {
  const { root } = openProject(process.cwd());
  const request = readRequest();
  const { branch, head: name, inSession = false } = request;
  if (inSession) requireCurrentMain(root);
  const map = readProjectMap(root);
  const target = parseBranch(map, branch);
  if (target.role === MAINTENANCE) requireOwner(map, request);
  else refuseOwner(map, request);
  const head = resolveObject(root, `${name}^{commit}`);
  if (head === null) throw new Error(`commit ${name} tidak ditemukan`);

  const commits = readCommits(root, target, head, inSession);
  const { roles, problems } = assignRoles(root, map, target, commits, head);
  if (roles.size !== commits.size) throw new Error(`${commits.size - roles.size} commit tidak terpetakan ke peran`);
  const changes = readChanges(root, commits);
  const gitleaks = request.gitleaks === undefined ? null : openGitleaks(request.gitleaks);
  const scan = { gitleaks, toRead: { unread: new Set(), gradle: new Set(), email: new Set() } };
  try {
    problems.push(...checkCommits(root, map, commits, changes, roles, scan));
  } finally {
    gitleaks?.close();
  }
  if (problems.length > 0) {
    const lines = problems.slice(0, MAX_PROBLEMS).map(({ commit, role, text }) => `- ${short(commit.id)} (${role ?? SESSION}): ${text}`);
    if (problems.length > MAX_PROBLEMS) lines.push(`- dan ${problems.length - MAX_PROBLEMS} masalah lain`);
    refuse(`${problems.length} masalah di ${commits.size} commit.\n${lines.map(forLog).join('\n')}\nMenghapus isinya di commit berikutnya tidak cukup. Buat ulang branch tanpa commit itu; rahasia yang sudah terkirim dianggap bocor dan harus diganti.`);
  }
  // Names the version of the map and of this check, so an older result can be recognized.
  const basis = `main ${short(resolveObject(root, MAIN_REF))}`;
  const scanned = forLog(scannedWith(scan));
  if (target.role === MAINTENANCE) {
    requireUsableMap(root, head);
    const account = inSession ? ` Akun pembuat pull request baru diperiksa di GitHub dan harus ${map.pemilik}.` : '';
    return `Lolos: ${commits.size} commit pemeliharaan diperiksa terhadap ${basis}, hanya berisi file terlindungi dan tanpa rahasia yang dikenali. ${scanned}${account}`;
  }
  const account = inSession && map.pemilik !== null ? ` Akun pembuat pull request baru diperiksa di GitHub: wajib dibuat akun agent, bukan ${map.pemilik}.` : '';
  return `Lolos: ${commits.size} commit diperiksa terhadap peta di ${basis}, tanpa file di luar wewenang dan tanpa rahasia yang dikenali. ${scanned}${account}`;
}

try {
  console.log(run());
} catch (error) {
  const refused = error instanceof Refusal;
  const [first, ...rest] = error.message.split('\n');
  console.log([`${refused ? 'DITOLAK' : 'GAGAL'}: ${forLog(first)}`, ...rest.map(forLog)].join('\n'));
  process.exitCode = refused ? EXIT.refused : EXIT.failed;
}
