import { execFileSync } from 'node:child_process';
import { lstatSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const MAIN_REF = 'refs/heads/main';
// A session that starts on another branch may only know main under this name.
export const REMOTE_MAIN_REF = 'refs/remotes/origin/main';
const WORKTREE_FOLDER = '.claude/worktrees/';

// An agent may have changed the git setup, so no program named there is started,
// and replacement objects cannot show a different history than the one being merged.
const SAFE_CONFIG = ['-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=/dev/null', '-c', 'diff.external=', '-c', 'core.quotePath=false'];
const SAFE_ENV = { GIT_NO_REPLACE_OBJECTS: '1', GIT_OPTIONAL_LOCKS: '0', LC_ALL: 'C' };

export const splitNul = (text) => text.split('\0').filter(Boolean);

export function runGit(folder, args, { env = {}, input, encoding = 'utf8' } = {}) {
  return execFileSync('git', ['-C', folder, ...SAFE_CONFIG, ...args], {
    encoding,
    env: { ...process.env, ...SAFE_ENV, ...env },
    input,
    maxBuffer: 256 * 1024 * 1024,
    stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
  });
}

/** The commit or object a name points to, or null when it does not exist. */
export function resolveObject(folder, name) {
  try {
    return runGit(folder, ['rev-parse', '--verify', '--quiet', name]).trim();
  } catch (error) {
    if (error.status === 1) return null;
    throw error;
  }
}

/** The name under which this repository knows main, or null when it knows none. */
export const knownMain = (folder) => [MAIN_REF, REMOTE_MAIN_REF].find((ref) => resolveObject(folder, ref) !== null) ?? null;

/** The content of a file as bytes, because it can be an archive or an image. */
export const readBlob = (folder, id) => runGit(folder, ['cat-file', 'blob', id], { encoding: 'buffer' });

/** The size in bytes of every blob, without reading its content. */
export function blobSizes(folder, ids) {
  if (ids.length === 0) return [];
  const output = runGit(folder, ['cat-file', '--batch-check=%(objecttype) %(objectsize)'], { input: `${ids.join('\n')}\n` });
  return output.trimEnd().split('\n').map((line, index) => {
    const [, size] = line.match(/^blob (\d+)$/) ?? [];
    if (size === undefined) throw new Error(`objek ${ids[index]} bukan isi file`);
    return Number(size);
  });
}

export const branchName = (ref) => ref.replace(/^refs\/heads\//, '');

/** The branch ref that is checked out, or null on a detached HEAD. */
export function currentBranch(folder) {
  try {
    return runGit(folder, ['symbolic-ref', '--quiet', 'HEAD']).trim();
  } catch (error) {
    if (error.status === 1) return null;
    throw error;
  }
}

export function isAncestor(folder, ancestor, commit) {
  try {
    runGit(folder, ['merge-base', '--is-ancestor', ancestor, commit]);
    return true;
  } catch (error) {
    if (error.status === 1) return false;
    throw error;
  }
}

/** Runs `use` with a new index of `commit`, free of flags that hide files such as assume-unchanged. */
export function withCleanIndex(folder, commit, use) {
  const temporary = mkdtempSync(join(tmpdir(), 'hidup-index-'));
  try {
    const env = { GIT_INDEX_FILE: join(temporary, 'index') };
    runGit(folder, ['read-tree', commit], { env });
    return use(env);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

/**
 * Whether a file or folder has exactly the bytes and modes of `commit`. Unlike `git diff`, this ignores the filters and
 * flags in the git setup, which could make a changed file look the same.
 */
export function isSameAsCommit(folder, commit, path) {
  const files = splitNul(runGit(folder, ['ls-tree', '-r', '-z', commit, '--', path])).map((line) => {
    const [, mode, id, name] = line.match(/^(\d+) \w+ ([0-9a-f]+)\t([^]*)$/);
    return { mode, id, name };
  });
  const unchanged = files.every(({ mode, id, name }) => {
    const found = lstatSync(join(folder, name), { throwIfNoEntry: false });
    if (!found?.isFile() || mode !== ((found.mode & 0o100) === 0 ? '100644' : '100755')) return false;
    return runGit(folder, ['hash-object', '--no-filters', '--', name]).trim() === id;
  });
  return unchanged && withCleanIndex(folder, commit, (env) => runGit(folder, ['ls-files', '--others', '--', path], { env }) === '');
}

/** Files that differ from HEAD, including untracked ones; agent worktrees are left out. */
export function uncommittedFiles(folder) {
  return withCleanIndex(folder, 'HEAD', (env) => splitNul(
    runGit(folder, ['status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all', '--ignore-submodules=none'], { env }),
  ).map((line) => line.slice(3)).filter((path) => !path.startsWith(WORKTREE_FOLDER)));
}

/** Changed files between two commits or trees, with the file mode and blob ID after the change. */
export function changedFiles(folder, before, after) {
  const fields = splitNul(runGit(folder, ['diff-tree', '-r', '-z', '--raw', '--no-renames', '--no-ext-diff', before, after]));
  const files = [];
  for (let i = 0; i < fields.length; i += 2) {
    const [, mode, , id] = fields[i].split(' ');
    files.push({ path: fields[i + 1], mode, id });
  }
  return files;
}

/** The tree git makes when it merges two commits by itself, and the files it could not merge. */
export function automaticMerge(folder, ours, theirs) {
  let output;
  try {
    output = runGit(folder, ['merge-tree', '--write-tree', '--name-only', '--no-messages', ours, theirs]);
  } catch (error) {
    if (error.status !== 1) throw error;
    output = error.stdout;
  }
  const [tree, ...conflicts] = output.trim().split('\n');
  return { tree, conflicts };
}
