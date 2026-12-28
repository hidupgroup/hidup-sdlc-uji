// What an agent must not change while it works: main, git hooks and settings, and the
// Claude Code settings that keep the hooks and the sandbox on.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, readlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { MAIN_REF, resolveObject } from './git.mjs';

const GUARD_KEYS = [
  'disableAllHooks', 'hooks', 'sandbox', 'worktree', 'disableSkillShellExecution', 'enabledPlugins',
  'disableClaudeAiConnectors', 'allowedMcpServers', 'enableArtifact',
];
// Git itself writes this file during maintenance.
const WRITTEN_BY_GIT = ['refs'];

const hash = (content) => createHash('sha256').update(content).digest('hex');

export function fileFingerprint(path) {
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (!info) return 'missing';
  if (info.isSymbolicLink()) return `link:${readlinkSync(path)}`;
  if (!info.isFile()) return 'not a file';
  return `${info.mode & 0o111 ? 'x' : '-'}:${hash(readFileSync(path))}`;
}

function folderFingerprint(folder, ignored = []) {
  const info = lstatSync(folder, { throwIfNoEntry: false });
  if (!info?.isDirectory()) return fileFingerprint(folder);
  const files = readdirSync(folder, { recursive: true }).map(String).filter((name) => !ignored.includes(name)).sort();
  return hash(JSON.stringify(files.map((name) => [name, fileFingerprint(join(folder, name))])));
}

function guardSettings(path) {
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return '{}';
    throw error;
  }
  try {
    const settings = JSON.parse(text) ?? {};
    const guarded = Object.fromEntries(GUARD_KEYS.filter((key) => settings[key] !== undefined).map((key) => [key, settings[key]]));
    // Only deny: an allow rule the user saves while an agent works does not loosen a guard.
    return JSON.stringify({ ...guarded, deny: settings.permissions?.deny });
  } catch {
    // A broken settings file is compared as a whole.
    return hash(text);
  }
}

/** Reads files directly, because running git first could start a program an agent has planted. */
export function captureFiles({ root, commonGitDir }) {
  const userSettings = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'settings.json');
  return {
    '.git/hooks': folderFingerprint(join(commonGitDir, 'hooks')),
    '.git/config': fileFingerprint(join(commonGitDir, 'config')),
    '.git/info': folderFingerprint(join(commonGitDir, 'info'), WRITTEN_BY_GIT),
    'pengaturan Claude Code pengguna': guardSettings(userSettings),
    'pengaturan Claude Code proyek': guardSettings(join(root, '.claude', 'settings.json')),
    'pengaturan Claude Code lokal': guardSettings(join(root, '.claude', 'settings.local.json')),
  };
}

export function captureState(project) {
  return { files: captureFiles(project), main: resolveObject(project.root, MAIN_REF) };
}

export function changedGuards(before, project) {
  const now = captureFiles(project);
  return Object.keys(now).filter((name) => now[name] !== before.files[name]);
}
