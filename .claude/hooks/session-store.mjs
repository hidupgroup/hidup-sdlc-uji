import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const ACTIVITY_FILE = 'activity.jsonl';
const AGENT_SUFFIX = '.agent.json';
const CALL_SUFFIX = '.call.json';

/**
 * Where the hooks keep their records. Only a plugin gets a folder from Claude Code; hooks copied into
 * `.claude/` of a project use a fixed one, which tools/alur-agent.md names for the gate check.
 */
export function dataFolder() {
  const home = dirname(dirname(fileURLToPath(import.meta.url)));
  return process.env.CLAUDE_PLUGIN_DATA || (basename(home) === '.claude' ? join(homedir(), '.claude', 'hidup-data') : null);
}

// IDs come from outside, so they are hashed before being used as file names.
const safeName = (id) => createHash('sha256').update(String(id)).digest('hex').slice(0, 32);

function sessionsFolder(dataFolder) {
  // No fallback to a temporary folder: agents can write there and forge a registration.
  if (!dataFolder) throw new Error('folder data plugin (CLAUDE_PLUGIN_DATA) tidak diketahui');
  return join(dataFolder, 'access', 'sessions');
}

function readIfPresent(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function listFolder(folder) {
  try {
    return readdirSync(folder);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

/** The newest record of an agent from any session, because a resumed session can get a new ID. */
export function findAgent(dataFolder, agentId) {
  const root = sessionsFolder(dataFolder);
  const records = listFolder(root).flatMap((session) => {
    const text = readIfPresent(join(root, session, safeName(agentId) + AGENT_SUFFIX));
    return text === null ? [] : [JSON.parse(text)];
  });
  return records.sort((a, b) => (b.saved ?? 0) - (a.saved ?? 0))[0] ?? null;
}

// Spaces and line breaks can change when the main session saves a report; its words cannot.
const recordPath = (dataFolder, type, text) => {
  if (!dataFolder) throw new Error('folder data plugin (CLAUDE_PLUGIN_DATA) tidak diketahui');
  const key = createHash('sha256').update(`${type}\n${text.trim().replace(/\s+/g, ' ')}`).digest('hex');
  return join(dataFolder, 'access', 'skill-records', `${key}.json`);
};

/** Keeps the result of a skill check under the hash of the agent's final answer. Not removed with old sessions, because a gate can close weeks later. */
export function saveSkillRecord(dataFolder, type, text, record) {
  const path = recordPath(dataFolder, type, text);
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  writeFileSync(path, JSON.stringify(record));
}

export function findSkillRecord(dataFolder, type, text) {
  const content = readIfPresent(recordPath(dataFolder, type, text));
  return content === null ? null : JSON.parse(content);
}

/** Records of one session: paths, hashes, and times only; file contents are never stored. */
export function openSession(dataFolder, sessionId) {
  const folder = join(sessionsFolder(dataFolder), safeName(sessionId));
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const readAll = (suffix) => listFolder(folder).filter((name) => name.endsWith(suffix)).flatMap((name) => {
    // A call can be claimed by another agent between listing and reading.
    const text = readIfPresent(join(folder, name));
    return text === null ? [] : [{ ...JSON.parse(text), file: name }];
  });

  return {
    recordActivity(entry) {
      appendFileSync(join(folder, ACTIVITY_FILE), `${JSON.stringify({ ...entry, time: Date.now() })}\n`);
    },
    activities() {
      return (readIfPresent(join(folder, ACTIVITY_FILE)) ?? '').split('\n').filter(Boolean).map((line) => JSON.parse(line));
    },
    registerCall(callId, call) {
      writeFileSync(join(folder, safeName(callId) + CALL_SUFFIX), JSON.stringify({ ...call, time: Date.now() }));
    },
    pendingCalls: () => readAll(CALL_SUFFIX),
    dropCall(call) {
      rmSync(join(folder, call.file), { force: true });
    },
    /** Takes a registered call for a new agent; false when another agent took it first. */
    claimCall(call, agentId) {
      try {
        renameSync(join(folder, call.file), join(folder, safeName(agentId) + AGENT_SUFFIX));
        return true;
      } catch (error) {
        if (error.code === 'ENOENT') return false;
        throw error;
      }
    },
    saveAgent({ file, ...agent }) {
      writeFileSync(join(folder, safeName(agent.id) + AGENT_SUFFIX), JSON.stringify({ ...agent, saved: Date.now() }));
    },
    agents: () => readAll(AGENT_SUFFIX),
  };
}

export function removeOldSessions(dataFolder) {
  const root = sessionsFolder(dataFolder);
  for (const name of listFolder(root)) {
    const folder = join(root, name);
    const info = statSync(folder, { throwIfNoEntry: false });
    if (info && Date.now() - info.mtimeMs > MAX_AGE_MS) rmSync(folder, { recursive: true, force: true });
  }
}
