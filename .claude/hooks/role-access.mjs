// PreToolUse hook: in review mode an agent only uses tools that read; in work mode it writes only the files
// of its role, inside its own worktree.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  MAP_FILE, TEAM_PREFIX, canModify, describeAccess, hasMap, isKnownRole, openProject, pathInside, physicalPath, readMap, writeTargets,
} from './access-rules.mjs';
import { deny } from './hook-output.mjs';
import { IS_PROJECT_COPY } from './install-location.mjs';
import { dataFolder, findAgent, openSession } from './session-store.mjs';
import { AGENTS_FOLDER, agentType } from './team.mjs';

const WRITE_TOOLS = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit'];
const SHELL_TOOLS = ['Bash', 'Monitor', 'PowerShell'];
// SubagentHandback returns the report; hooks.json leaves the same tools out, so they start no process.
const READ_TOOLS = ['Read', 'Grep', 'Glob', 'LS', 'WebSearch', 'WebFetch', 'ToolSearch', 'SubagentHandback'];
const SKILLS_FOLDER = join(AGENTS_FOLDER, '..', 'skills');
const REPORT = 'Jangan mencari jalan lain, termasuk lewat Bash; laporkan perubahan yang dibutuhkan kepada sesi utama.';

/** The reason to deny a write by an agent, or null when it is allowed. */
function writeRefusal({ input, type, agent, project, targets }) {
  let onMain;
  try {
    onMain = readMap(project.root);
  } catch (error) {
    return `${MAP_FILE} di branch main tidak dapat dipakai (${error.message}). Semua agent ditolak sampai sesi utama memperbaikinya.`;
  }
  if (onMain === null) return type.startsWith(TEAM_PREFIX) ? `Branch main belum memiliki ${MAP_FILE}, sehingga ${type} belum boleh mengubah file.` : null;
  const { map } = onMain;
  if (!isKnownRole(map, type)) return `Agent "${type}" tidak tercantum di ${MAP_FILE}, sehingga tidak boleh mengubah file.`;
  if (targets.length === 0) return `${type} tidak menyebutkan file tujuan.`;

  if (!agent || agent.root === project.root) return `${type} tidak memiliki worktree sendiri, sehingga tidak boleh mengubah file. ${REPORT}`;

  for (const target of targets) {
    if (input.scratchpad_dir && pathInside(physicalPath(input.scratchpad_dir), target) !== null) continue;
    const path = pathInside(agent.root, target);
    if (path === null) return `${type} hanya boleh menulis di worktree-nya, ${agent.root}, bukan ke ${target}. ${REPORT}`;
    if (!canModify(map, type, path)) return `${type} tidak berwenang mengubah ${path}. File yang boleh diubah: ${describeAccess(map, type)}. ${REPORT}`;
  }
  return null;
}

/**
 * A skill from elsewhere can start an agent with tools of its own, so a reviewer loads only the skills of the team, by
 * the one name they have here. In a project a personal skill in a folder of the same name would be loaded instead.
 */
function skillRefusal(type, skill) {
  const written = String(skill ?? '');
  const name = written.startsWith(TEAM_PREFIX) ? written.slice(TEAM_PREFIX.length) : written;
  const refuse = (reason) => `${type || 'Agent ini'} berjalan dalam mode review: skill "${written}" ditolak, karena ${reason}. Sebutkan di laporan kalau skill itu tidak dapat dimuat.`;
  if (!/^[a-z0-9-]+$/.test(name) || !existsSync(join(SKILLS_FOLDER, name, 'SKILL.md'))) return refuse('hanya skill tim hidup yang boleh dimuat');
  const fullName = IS_PROJECT_COPY ? name : TEAM_PREFIX + name;
  if (written !== fullName) return refuse(`namanya di sini "${fullName}"`);
  const personal = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'skills', name);
  return IS_PROJECT_COPY && existsSync(personal) ? refuse('ada skill pribadi dengan nama yang sama') : null;
}

function refusal(input, targets, project) {
  if (READ_TOOLS.includes(input.tool_name)) return null;
  const type = agentType(input.agent_type) ?? '';
  const agent = input.agent_id ? findAgent(dataFolder(), input.agent_id) : null;
  // An agent without a registered mode is treated as a reviewer: a team agent anywhere, and any other agent, such
  // as one started by a skill, in a project with an access map.
  const mode = agent?.mode ?? (type.startsWith(TEAM_PREFIX) || hasMap(project) ? 'review' : null);
  if (input.tool_name === 'Skill') return mode === 'review' ? skillRefusal(type, input.tool_input?.skill) : null;
  if (mode === 'review') {
    return `${type || 'Agent ini'} berjalan dalam mode review: ${input.tool_name} ditolak. Kembalikan laporan sebagai teks di jawaban akhir; sesi utama yang menyimpannya.${SHELL_TOOLS.includes(input.tool_name) ? ' Kalau perlu mencari file, minta sesi utama mencarinya dan mengirim daftar path.' : ''}`;
  }
  return WRITE_TOOLS.includes(input.tool_name) ? writeRefusal({ input, type, agent, project, targets }) : null;
}

function check(input, isAgent) {
  const path = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
  if (isAgent) {
    const project = openProject(process.env.CLAUDE_PROJECT_DIR || input.cwd);
    const reason = refusal(input, path ? writeTargets(path, input.cwd) : [], project);
    if (reason) deny(reason);
    return;
  }
  if (![...WRITE_TOOLS, ...SHELL_TOOLS].includes(input.tool_name)) return;
  // Known activity of the main session is not blamed on an agent that runs at the same time.
  openSession(dataFolder(), input.session_id)
    .recordActivity({ tool: input.tool_name, paths: path ? writeTargets(path, input.cwd) : [] });
}

// Until the input is read the caller is unknown, so it is treated as an agent.
let isAgent = true;
try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  isAgent = Boolean(input.agent_id) || (agentType(input.agent_type) ?? '').startsWith(TEAM_PREFIX);
  check(input, isAgent);
} catch (error) {
  // A failed check blocks an agent. The main session is not restricted by this hook.
  process.stderr.write(`[Pembatasan akses hidup] Pemeriksaan gagal: ${error.message}\n`);
  process.exitCode = isAgent ? 2 : 0;
}
