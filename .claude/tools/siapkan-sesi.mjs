#!/usr/bin/env node
// Prepares a cloud session: checks that its settings are those of main, switches to the branch of the task with the
// newest main in it, and checks the settings again (CR-002 K50). Hooks are read from the branch that is checked out,
// so a branch that stayed behind would bring old hooks. Never pushes.
//
//   node siapkan-sesi.mjs --proyek <project> --peran <role, or integrasi> [--lanjut]
//   node siapkan-sesi.mjs --periksa      (only the check of the settings)
//
//   --lanjut   the branch must already exist; without it, a branch of that name is work of an earlier task and is refused
//
// Exit codes: 0 ready, 1 stopped with a reason, 2 failed, for example because GitHub cannot be reached.
import { parseArgs } from 'node:util';
import { MAP_FILE, TEAM_PREFIX, isKnownRole, openProject, parseMap } from '../hooks/access-rules.mjs';
import { MAIN_REF, REMOTE_MAIN_REF, branchName, currentBranch, isAncestor, resolveObject, runGit, splitNul } from '../hooks/git.mjs';

const INTEGRATION = 'integrasi';
const PROJECT_NAME = /^[a-z0-9][a-z0-9._-]*$/;
const SAME = 'pengaturan sama dengan main';
// Everything Claude Code reads as settings or instructions. :(top) covers the whole project from any folder in it.
const SETTINGS_NAMES = ['.claude', '.mcp.json', 'CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md'];
const SETTINGS = SETTINGS_NAMES.map((name) => `:(top)${name}`);
// Claude also reads them in the folder of a file it opens. Only for files in git: packages in node_modules/ have their own.
const SETTINGS_BELOW = SETTINGS_NAMES.map((name) => `:(top,glob)**/${name}${name === '.claude' ? '/**' : ''}`);
// Named here, because a clone of a single branch does not follow the others by itself.
const ALL_BRANCHES = '+refs/heads/*:refs/remotes/origin/*';
const WORKTREES = ':(top,exclude).claude/worktrees/';

class Stop extends Error {}
const stop = (reason) => { throw new Stop(reason); };
const list = (paths) => paths.map((path) => `- ${path}`).join('\n');
const reasonOf = (error) => error.stderr?.trim() || error.message;

function fetchFromGitHub(git, ...what) {
  try {
    git('fetch', '--quiet', 'origin', ...what);
  } catch (error) {
    throw new Error(`pengambilan dari GitHub tidak berhasil: ${reasonOf(error)}`);
  }
}

/** At the root of the project it also sees files that git does not track or was told to ignore. */
function checkSettings(git, when) {
  const changed = splitNul(git('diff', '--name-only', '-z', REMOTE_MAIN_REF, '--', ...SETTINGS, ...SETTINGS_BELOW));
  const untracked = splitNul(git('ls-files', '--others', '-z', '--full-name', '--', ...SETTINGS, WORKTREES));
  const found = [...new Set([...changed, ...untracked])];
  if (found.length > 0) stop(`${when}, pengaturan berbeda dari main di GitHub:\n${list(found)}\nJangan melanjutkan pekerjaan dan jangan push. Laporkan kepada Pemilik proyek, dan mulai sesi baru dari main.`);
}

/** Merges without leaving a half merge behind; returns the files in conflict. */
function merge(git, ref) {
  try {
    git('merge', '--quiet', '--no-ff', '--no-edit', ref);
    return [];
  } catch (error) {
    const conflicts = splitNul(git('diff', '--name-only', '--diff-filter=U', '-z'));
    if (conflicts.length === 0) throw new Error(`penggabungan ${ref} tidak berjalan: ${reasonOf(error)}`);
    git('merge', '--abort');
    return conflicts;
  }
}

/** Runs a step after the switch. When it stops or fails, the session goes back, and the first problem stays the one that is named. */
function orUndo(undo, step) {
  try {
    return step();
  } catch (error) {
    try {
      undo();
    } catch (second) {
      const Kind = error instanceof Stop ? Stop : Error;
      throw new Kind(`${reasonOf(error)}\nSesi belum kembali ke keadaan semula: ${reasonOf(second)}\nJangan melanjutkan pekerjaan di sesi ini. Laporkan kepada Pemilik proyek, dan mulai sesi baru dari main.`);
    }
    throw error;
  }
}

function describeBranch(git, name) {
  const [id, date] = git('show', '--no-patch', '--no-show-signature', '--format=%H %cs', name).trim().split(' ');
  return `commit terakhir ${id.slice(0, 10)} tanggal ${date}, dan ${git('rev-list', '--count', `${REMOTE_MAIN_REF}..${name}`).trim()} commit di sana belum ada di main`;
}

/** Switches to the branch and returns how to undo that. Refuses before anything has changed. */
function openBranch(root, git, { branch, base, resume }) {
  const [local, remote] = [`refs/heads/${branch}`, `refs/remotes/origin/${branch}`];
  const [here, onGitHub] = [local, remote].map((ref) => resolveObject(root, ref));
  const start = currentBranch(root);
  const back = start === null ? ['--detach', resolveObject(root, 'HEAD')] : [branchName(start)];
  const goBack = () => {
    // A merge that stopped without a conflict, for example because its commit could not be signed, is still open.
    if (resolveObject(root, 'MERGE_HEAD') !== null) git('merge', '--abort');
    git('switch', '--quiet', ...back);
  };
  const goBackAndDelete = () => { goBack(); git('branch', '--quiet', '--delete', '--force', branch); };

  if (!resume) {
    const found = onGitHub === null ? here && local : remote;
    if (found) stop(`branch ${branch} sudah ada: ${describeBranch(git, found)}. Kalau tugas ini melanjutkan pekerjaan itu, ulangi dengan --lanjut. Kalau itu sisa pekerjaan lama, jangan memakainya: tanyakan kepada Pemilik proyek apakah branch lama dihapus atau proyek ini memakai nama lain.`);
    git('switch', '--quiet', '--no-track', '--create', branch, base);
    return goBackAndDelete;
  }
  if (here === null && onGitHub === null) stop(`branch ${branch} belum ada, jadi tidak ada yang dilanjutkan. Periksa nama proyek dan perannya, atau ulangi tanpa --lanjut.`);
  if (here === null) {
    git('switch', '--quiet', '--no-track', '--create', branch, remote);
    // What --track does, which git refuses in a clone of a single branch.
    orUndo(goBackAndDelete, () => {
      git('config', `branch.${branch}.remote`, 'origin');
      git('config', `branch.${branch}.merge`, local);
    });
  } else {
    const behind = onGitHub !== null && !isAncestor(root, onGitHub, here);
    if (behind && !isAncestor(root, here, onGitHub)) stop(`branch ${branch} di sesi ini berbeda dari GitHub, dan keduanya punya commit sendiri. Laporkan kepada Pemilik proyek.`);
    git('switch', '--quiet', branch);
    if (behind) orUndo(goBack, () => git('merge', '--quiet', '--ff-only', remote));
  }
  return goBack;
}

function prepare(root, git, { project, role, resume }) {
  if (!PROJECT_NAME.test(project ?? '')) stop('--proyek wajib berisi nama proyek dengan huruf kecil, misalnya kasir.');
  // Not from the local main, which a cloud session can have in an older state.
  const id = resolveObject(root, `${REMOTE_MAIN_REF}:${MAP_FILE}`) ?? stop(`${MAP_FILE} belum ada di main, jadi plugin belum terpasang di proyek ini.`);
  const map = parseMap(git('cat-file', 'blob', id));
  if (role !== INTEGRATION && !isKnownRole(map, TEAM_PREFIX + role)) stop(`--peran wajib berisi nama peran di peta akses, atau ${INTEGRATION} untuk sesi utama.`);

  const branch = `kerja/${project}/${role}`;
  const integration = `origin/kerja/${project}/${INTEGRATION}`;
  const withIntegration = role !== INTEGRATION && resolveObject(root, `refs/remotes/${integration}`) !== null;
  const undo = openBranch(root, git, { branch, base: withIntegration ? integration : 'origin/main', resume });

  // Hooks are read from the folder, so the session must not stay on a branch whose settings are other or unknown.
  orUndo(undo, () => {
    const conflicts = merge(git, 'origin/main');
    if (conflicts.length > 0) stop(`main tidak dapat digabungkan ke ${branch}, dan sesi sudah dikembalikan ke keadaan semula. Konflik di:\n${list(conflicts)}\nLaporkan kepada Pemilik proyek.`);
    // Possible now that another branch is checked out. The check before a push reads this main. Both names move together.
    fetchFromGitHub(git, 'main:main', `+${MAIN_REF}:${REMOTE_MAIN_REF}`);
    checkSettings(git, `Di branch ${branch}, yang sudah ditinggalkan lagi`);
  });

  const open = withIntegration && resume ? orUndo(undo, () => merge(git, integration)) : [];
  if (open.length > 0) stop(`branch integrasi belum dapat digabungkan ke ${branch}. Konflik di:\n${list(open)}\nPengaturannya sudah sama dengan main. Kalau semua file itu milik peranmu, jalankan git merge --no-ff ${integration}, selesaikan konfliknya, lalu commit. Kalau tidak, laporkan kepada sesi utama.`);
  orUndo(undo, () => checkSettings(git, `Sesudah branch integrasi digabungkan ke ${branch}, yang sudah ditinggalkan lagi`));
  return `SIAP: branch ${branch}, ${SAME} ${resolveObject(root, MAIN_REF).slice(0, 10)}.`;
}

function run() {
  const { values } = parseArgs({ options: { proyek: { type: 'string' }, peran: { type: 'string' }, lanjut: { type: 'boolean', default: false }, periksa: { type: 'boolean', default: false } } });
  const { root, commonGitDir } = openProject(process.cwd());
  if (commonGitDir === null) throw new Error('folder ini bukan repositori git');
  const git = (...args) => runGit(root, args, { env: { GIT_TERMINAL_PROMPT: '0' } });
  fetchFromGitHub(git, ALL_BRANCHES);
  checkSettings(git, 'Di awal sesi');
  return values.periksa ? SAME : prepare(root, git, { project: values.proyek, role: values.peran, resume: values.lanjut });
}

try {
  console.log(run());
} catch (error) {
  const stopped = error instanceof Stop;
  console.log(`${stopped ? 'BERHENTI' : 'GAGAL'}: ${stopped ? error.message : reasonOf(error)}`);
  process.exitCode = stopped ? 1 : 2;
}
