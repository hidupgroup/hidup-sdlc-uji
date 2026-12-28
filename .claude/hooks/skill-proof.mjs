// Compares the skills an agent names on the first line of its result, and the mandatory skills in its
// agent file, with the Skill calls in its own transcript (C2-027).
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { TEAM_PREFIX } from './access-rules.mjs';
import { AGENTS_FOLDER } from './team.mjs';

export const SKILL_LINE = 'Skill dimuat:';

const CLAIM = /^Skill dimuat\s*:(.*)$/i;
const MANDATORY = /^## Skill yang dimuat sebelum bekerja\n+Wajib: (.+)$/m;
const NOTHING = ['', '-', 'tidak ada', 'belum ada'];
// Claude Code writes the transcript in the background, so the last calls can arrive after the stop event.
const READ_ATTEMPTS = 10;
const READ_WAIT_MS = 200;

const fullName = (skill) => (skill.includes(':') ? skill : TEAM_PREFIX + skill);

/** The skills named on the first line that is not empty, or null when that line is something else. */
function claimedSkills(message) {
  const line = message.split('\n').map((text) => text.replace(/[*`]/g, '').trim()).find(Boolean) ?? '';
  const list = line.match(CLAIM)?.[1];
  if (list === undefined) return null;
  const names = list.replace(/\([^)]*\)/g, '').split(/[,;]|\sdan\s/).map((name) => name.trim().replace(/^\/|\.$/g, '').toLowerCase());
  return new Set(names.filter((name) => !NOTHING.includes(name)).map(fullName));
}

function parseEntry(line) {
  try {
    return JSON.parse(line);
  } catch {
    // The last line can be half written. A call lost this way is reported, never assumed.
    return null;
  }
}

/** The skills whose Skill call returned without an error. */
function loadedSkills(path) {
  const calls = new Map();
  const loaded = new Set();
  for (const entry of readFileSync(path, 'utf8').split('\n').map(parseEntry)) {
    const content = entry?.message?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (entry.type === 'assistant' && block.type === 'tool_use' && block.name === 'Skill') calls.set(block.id, block.input?.skill);
      const skill = entry.type === 'user' && block.type === 'tool_result' && !block.is_error && calls.get(block.tool_use_id);
      if (skill) loaded.add(fullName(String(skill).replace(/^\//, '').toLowerCase()));
    }
  }
  return loaded;
}

const without = (names, others) => [...names].filter((name) => !others.has(name));

/** The mandatory skills in the agent file of a role. */
export function requiredSkills(type) {
  const name = `${type.slice(TEAM_PREFIX.length)}.md`;
  const list = readFileSync(join(AGENTS_FOLDER, name), 'utf8').match(MANDATORY)?.[1] ?? '';
  const skills = [...list.matchAll(/`([^`]+)`/g)].map(([, skill]) => fullName(skill));
  if (skills.length === 0) throw new Error(`agents/${name} tidak memuat daftar "Wajib:"`);
  return skills;
}

/** Reads the transcript again until it shows every expected skill, or until the attempts run out. */
async function readLoadedSkills(path, expected) {
  for (let attempt = 1; attempt < READ_ATTEMPTS; attempt += 1) {
    if (existsSync(path)) {
      const loaded = loadedSkills(path);
      if (without(expected, loaded).length === 0) return loaded;
    }
    await sleep(READ_WAIT_MS);
  }
  return loadedSkills(path);
}

/** The finding to record for a stopped team agent, or null when its skill line is true and it loaded its mandatory skills. */
export async function checkSkillProof({ agent_type: type, last_assistant_message: message, agent_transcript_path: transcript }) {
  const notes = [];
  let violated = false;
  const claimed = claimedSkills(message ?? '');
  if (claimed === null) notes.push(`Baris pertama hasil bukan "${SKILL_LINE} <daftar>", sehingga skill yang ditulis tidak dapat dicocokkan.`);
  let required = [];
  try {
    required = requiredSkills(type);
  } catch (error) {
    notes.push(`Daftar skill wajib ${type} tidak dapat dibaca (${error.code ?? error.message}).`);
  }
  try {
    const named = claimed ?? new Set();
    const loaded = await readLoadedSkills(String(transcript).replace(/^~(?=\/)/, homedir()), new Set([...named, ...required]));
    const notLoaded = without(named, loaded);
    const missing = without(required, new Set([...loaded, ...named]));
    const notNamed = claimed === null ? [] : without(loaded, named);
    if (notLoaded.length > 0) notes.push(`Skill ditulis dimuat, tetapi tidak ada pemanggilan yang berhasil di transkrip: ${notLoaded.join(', ')}.`);
    if (missing.length > 0) notes.push(`Skill wajib peran ini tidak dimuat: ${missing.join(', ')}.`);
    if (notNamed.length > 0) notes.push(`Skill dimuat menurut transkrip, tetapi tidak ditulis di baris pertama hasil: ${notNamed.join(', ')}.`);
    violated = notLoaded.length > 0 || missing.length > 0;
  } catch (error) {
    notes.push(`Transkrip agent tidak dapat dibaca (${error.code ?? error.message}), sehingga skill yang dimuat tidak dapat dicocokkan.`);
  }
  return notes.length === 0 ? null : { status: violated ? 'Pelanggaran' : 'Perlu diperiksa', files: [], note: notes.join(' ') };
}
