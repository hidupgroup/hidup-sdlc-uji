import { existsSync, lstatSync, readlinkSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { knownMain, resolveObject, runGit } from './git.mjs';
import { IS_PROJECT_COPY } from './install-location.mjs';

export const MAP_FILE = '.claude/hidup-akses.json';
export const VIOLATION_LOG = 'docs/review/proses/pelanggaran-akses.md';
export const TEAM_PREFIX = 'hidup:';

const MAP_VERSION = 2;
const MAX_LINKS = 40;
const EXCLUDE_MARK = '!';

// Closed to agents even when the map allows them, so an agent cannot loosen its own
// limits, plant instructions for later sessions, or remove its traces.
const FORBIDDEN_FOLDERS = ['.claude', '.git'];
// GitHub only reads this folder in the root of a repository.
const FORBIDDEN_ROOT_FOLDER = '.github';
const FORBIDDEN_NAMES = ['claude.md', 'claude.local.md', 'agents.md', '.mcp.json', '.gitmodules'];
// Of the closed files, only these can change through a maintenance branch of the owner (CR-002 K7).
const MAINTENANCE_NAMES = ['claude.md', 'agents.md'];
const ACCOUNT_NAME = /^[a-z0-9](?:[a-z0-9-]{0,38})$/i;
const DECISION_LOG = 'docs/keputusan/log-keputusan.md';
const FORBIDDEN_FILES = [DECISION_LOG, VIOLATION_LOG];

// Reviewers return their reports as text, and the main session saves them here.
const REVIEW_REPORTS = 'docs/review/*.md';

const LINK_MODE = '120000';
const NESTED_REPOSITORY_MODE = '160000';

function gitInfo(folder) {
  try {
    const [root, commonGitDir] = runGit(
      folder, ['rev-parse', '--path-format=absolute', '--show-toplevel', '--git-common-dir'],
    ).trimEnd().split('\n');
    return { root: physicalPath(root), commonGitDir: physicalPath(commonGitDir) };
  } catch {
    // A folder outside a git work tree is a valid state; callers handle the null.
    return null;
  }
}

/** The path after following every symbolic link, also for files that do not exist yet. */
export function physicalPath(path, linksLeft = MAX_LINKS) {
  try {
    return realpathSync.native(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (linksLeft === 0) throw new Error(`Terlalu banyak tautan simbolik: ${path}`);
  if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
    const target = readlinkSync(path);
    return physicalPath(isAbsolute(target) ? target : `${dirname(path)}/${target}`, linksLeft - 1);
  }
  return join(physicalPath(dirname(path), linksLeft), basename(path));
}

export function openProject(folder) {
  const git = gitInfo(folder);
  return { root: git?.root ?? physicalPath(folder), commonGitDir: git?.commonGitDir ?? null };
}

/** The root of the worktree that contains `folder`, if it belongs to the project's repository. */
export function worktreeRoot(project, folder) {
  const git = gitInfo(folder);
  return git && git.commonGitDir === project.commonGitDir ? git.root : project.root;
}

/** `path` relative to `root` with forward slashes, or null when it is not inside. */
export function pathInside(root, path) {
  const result = relative(root, path);
  const outside = result === '' || result === '..' || result.startsWith(`..${sep}`) || isAbsolute(result);
  return outside ? null : result.split(sep).join('/');
}

/**
 * Write targets according to the file system and according to the path text. They differ
 * when ".." follows a symbolic link, so both must be allowed.
 */
export function writeTargets(path, workingFolder) {
  const raw = isAbsolute(path) ? path : `${workingFolder}/${path}`;
  return [...new Set([physicalPath(raw), physicalPath(resolve(raw))])];
}

function isValidPattern(pattern) {
  if (typeof pattern !== 'string') return false;
  const path = pattern.startsWith(EXCLUDE_MARK) ? pattern.slice(1) : pattern;
  return path !== '' && !path.startsWith('/') && !path.split('/').some((part) => part === '..' || part === '.');
}

function splitPatterns(patterns) {
  return {
    owned: patterns.filter((pattern) => !pattern.startsWith(EXCLUDE_MARK)),
    excluded: patterns.filter((pattern) => pattern.startsWith(EXCLUDE_MARK)).map((pattern) => pattern.slice(1)),
  };
}

/** Whether some name matches both patterns of one folder level. */
function namesOverlap(a, b) {
  const table = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(false));
  for (let i = a.length; i >= 0; i -= 1) {
    for (let j = b.length; j >= 0; j -= 1) {
      const skipA = i < a.length && table[i + 1][j];
      const skipB = j < b.length && table[i][j + 1];
      if (i === a.length && j === b.length) table[i][j] = true;
      else if (a[i] === '*' || b[j] === '*') table[i][j] = skipA || skipB;
      else table[i][j] = a[i] === b[j] && table[i + 1][j + 1];
    }
  }
  return table[0][0];
}

/** Whether some file matches both path patterns. */
function patternsOverlap(patternA, patternB) {
  const a = patternA.toLowerCase().split('/');
  const b = patternB.toLowerCase().split('/');
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    // An empty last part marks a folder pattern, which covers everything below it.
    if ((a[i] === '' && i === a.length - 1) || (b[i] === '' && i === b.length - 1)) return true;
    if (!namesOverlap(a[i], b[i])) return false;
  }
  return a.length === b.length;
}

/** Every file has one main owner; shared files must be listed as a collaboration area. Compares all pairs. */
function rejectSharedFiles({ peran, kolaborasi }) {
  const owned = Object.entries(peran).flatMap(([owner, patterns]) => {
    const { owned: paths, excluded } = splitPatterns(patterns);
    return paths.map((path) => ({ holder: owner, owner, path, excluded }));
  });
  // Every area is its own holder, so two areas with the same path are compared as well.
  const shared = kolaborasi.map((area, index) => ({ holder: index, owner: `area kolaborasi ${area.path}`, path: area.path, excluded: [] }));
  const entries = [...owned, ...shared];
  const excludes = (one, other) => one.excluded.some((pattern) => matchesIgnoringCase(pattern, other.path));
  const overlaps = entries.flatMap((one, i) => entries.slice(i + 1)
    .filter((other) => other.holder !== one.holder && patternsOverlap(one.path, other.path) && !excludes(one, other) && !excludes(other, one))
    .map((other) => `${one.path} (${one.owner}) dan ${other.path} (${other.owner})`));
  if (overlaps.length > 0) throw new Error(`kepemilikan tumpang tindih: ${overlaps.join('; ')}`);
}

export function parseMap(text) {
  const { versi, pemilik = null, peran, kolaborasi = [] } = JSON.parse(text) ?? {};
  if (versi !== MAP_VERSION) throw new Error(`versi peta harus ${MAP_VERSION}`);
  if (pemilik !== null && !(typeof pemilik === 'string' && ACCOUNT_NAME.test(pemilik))) throw new Error('"pemilik" harus berisi satu nama akun GitHub');
  if (typeof peran !== 'object' || peran === null) throw new Error('bagian "peran" tidak ada');
  for (const [role, patterns] of Object.entries(peran)) {
    if (!Array.isArray(patterns) || !patterns.every(isValidPattern)) throw new Error(`daftar path untuk ${role} tidak sah`);
  }
  const areRoles = (roles) => Array.isArray(roles) && roles.length > 0 && roles.every((role) => Object.hasOwn(peran, role));
  if (!Array.isArray(kolaborasi)) throw new Error('bagian "kolaborasi" harus berupa daftar');
  for (const { path, peran: members, penggabung } of kolaborasi) {
    if (!isValidPattern(path) || path.startsWith(EXCLUDE_MARK) || !areRoles(members) || !areRoles(penggabung)) {
      throw new Error(`area kolaborasi ${path} tidak sah`);
    }
  }
  rejectSharedFiles({ peran, kolaborasi });
  return { versi, pemilik, peran, kolaborasi };
}

/** The map on branch `main` and its git object ID; null when `main` has none, an error when it is invalid. */
export function readMap(root) {
  if (gitInfo(root) === null) return null;
  const main = knownMain(root);
  const id = main === null ? null : resolveObject(root, `${main}:${MAP_FILE}`);
  return id === null ? null : { id, map: parseMap(runGit(root, ['cat-file', 'blob', id])) };
}

/**
 * Whether the project uses the restrictions. A copy of the hooks is only installed together with a map, so there the
 * answer does not depend on main, which can be missing, too old, or unreadable. The plugin runs in every folder of the
 * user, and leaves a folder alone when no map is found in it, in its last commit, or on main.
 */
export function hasMap({ root, commonGitDir }) {
  if (IS_PROJECT_COPY || existsSync(join(root, MAP_FILE))) return true;
  if (commonGitDir === null) return false;
  try {
    return readMap(root) !== null || resolveObject(root, `HEAD:${MAP_FILE}`) !== null;
  } catch {
    return true;
  }
}

function matches(pattern, path) {
  const source = pattern.split('*').map((part) => part.replace(/[\\^$.+?()[\]{}|]/g, '\\$&')).join('[^/]*');
  return new RegExp(`^${source}${pattern.endsWith('/') ? '' : '$'}`).test(path);
}

/** For prohibitions: file systems on macOS and Windows usually ignore letter case. */
function matchesIgnoringCase(pattern, path) {
  return matches(pattern.toLowerCase(), path.toLowerCase());
}

export function isForbidden(path) {
  const lower = path.toLowerCase();
  const parts = lower.split('/');
  return parts.some((part) => FORBIDDEN_FOLDERS.includes(part))
    || (parts[0] === FORBIDDEN_ROOT_FOLDER && parts.length > 1)
    || FORBIDDEN_NAMES.includes(parts.at(-1))
    || FORBIDDEN_FILES.includes(lower);
}

/** Closed files that only a maintenance branch of the owner may change (CR-002 4.4); the other closed files stay closed. */
export function isMaintenanceFile(path) {
  const parts = path.toLowerCase().split('/');
  return parts.slice(0, -1).includes('.claude')
    || (parts[0] === FORBIDDEN_ROOT_FOLDER && parts.length > 1)
    || MAINTENANCE_NAMES.includes(parts.at(-1));
}

export const isKnownRole = (map, role) => Object.hasOwn(map.peran, role);

export function canModify(map, role, path) {
  if (!isKnownRole(map, role) || isForbidden(path)) return false;
  const { owned, excluded } = splitPatterns(map.peran[role]);
  if (owned.some((pattern) => matches(pattern, path)) && !excluded.some((pattern) => matchesIgnoringCase(pattern, path))) return true;
  return map.kolaborasi.some((area) => area.peran.includes(role) && matches(area.path, path));
}

/** Links and nested repositories, which nobody may add: they lead a reader or a check to another place. */
export const linksIn = (files) => files.filter(({ mode }) => mode === LINK_MODE || mode === NESTED_REPOSITORY_MODE).map(({ path }) => path);

/** Changed files outside the role, and links or nested repositories, which no role may add. */
export function ownershipProblems(map, role, files) {
  return {
    outside: files.filter(({ path }) => !canModify(map, role, path)).map(({ path }) => path),
    special: linksIn(files),
  };
}

/** Whether the main session may commit this file itself: a record or report that no role owns. */
export function isSessionFile(map, path) {
  if (path === DECISION_LOG || path === VIOLATION_LOG) return true;
  return matches(REVIEW_REPORTS, path) && !isForbidden(path) && !Object.keys(map.peran).some((role) => canModify(map, role, path));
}

/** The collaboration areas that contain at least one of the files. */
export function collaborationAreas(map, paths) {
  return map.kolaborasi.filter((area) => paths.some((path) => matches(area.path, path)));
}

/** The files a role may change, as shown to the agent; empty when there are none. */
export function describeAccess(map, role) {
  const { owned, excluded } = splitPatterns(map.peran[role]);
  const shared = map.kolaborasi.filter((area) => area.peran.includes(role)).map(({ path }) => path);
  const list = [...owned, ...shared].join(', ');
  return excluded.length > 0 ? `${list}, kecuali ${excluded.join(', ')}` : list;
}
