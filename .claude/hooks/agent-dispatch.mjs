// PreToolUse hook for the Agent tool: the main session declares on the first line of the prompt
// whether the agent works or reviews, and this hook registers that mode before the agent starts.
import { readFileSync } from 'node:fs';
import { MAP_FILE, TEAM_PREFIX, describeAccess, isKnownRole, openProject, readMap } from './access-rules.mjs';
import { MAIN_REF, currentBranch, resolveObject, uncommittedFiles } from './git.mjs';
import { deny } from './hook-output.mjs';
import { captureState } from './integrity.mjs';
import { dataFolder, findAgent, openSession } from './session-store.mjs';
import { agentType } from './team.mjs';

const MODES = { 'MODE: KERJA': 'work', 'MODE: REVIEW': 'review' };
const DEFAULT_TYPE = 'general-purpose';
// After this time a registered call is assumed to be cancelled if another mode is requested.
const CALL_WAIT_MS = 2 * 60 * 1000;
const MAX_FILES_SHOWN = 10;

function workRefusal({ type, isolation, project }) {
  if (isolation !== 'worktree') return 'Mode kerja wajib memakai isolation: "worktree" pada pemanggilan Agent.';
  if (!project.commonGitDir) return 'Mode kerja membutuhkan repositori git.';
  const onMain = readMap(project.root);
  if (onMain === null) return `${MAP_FILE} belum ada di branch main. Gabungkan peta itu ke main dahulu.`;
  if (!isKnownRole(onMain.map, type) || describeAccess(onMain.map, type) === '') {
    return `${type} tidak memiliki file di ${MAP_FILE}, sehingga hanya dapat dipanggil dalam mode review.`;
  }
  if ([null, MAIN_REF].includes(currentBranch(project.root))) {
    return 'Sesi utama harus berada di branch integrasi, misalnya kerja/<nama-proyek>, bukan di main atau di commit lepas.';
  }
  const files = uncommittedFiles(project.root);
  if (files.length > 0) {
    return `Commit keadaan dasar dahulu. File yang belum di-commit: ${files.slice(0, MAX_FILES_SHOWN).join(', ')}${files.length > MAX_FILES_SHOWN ? `, dan ${files.length - MAX_FILES_SHOWN} file lain` : ''}.`;
  }
  return null;
}

/** The reason to refuse the call, or null after registering it. */
function register(input) {
  const { subagent_type: name = DEFAULT_TYPE, prompt = '', isolation } = input.tool_input ?? {};
  const type = agentType(name);
  const mode = MODES[prompt.split('\n')[0].trim()] ?? null;
  const isTeam = type.startsWith(TEAM_PREFIX);
  const calledByTeam = (agentType(input.agent_type) ?? '').startsWith(TEAM_PREFIX);
  if (calledByTeam || (input.agent_id && (isTeam || mode === 'work' || findAgent(dataFolder(), input.agent_id)?.mode))) {
    return 'Agent tidak memanggil agent lain. Laporkan kebutuhannya kepada sesi utama.';
  }
  if (isTeam && mode === null) {
    return `Baris pertama prompt untuk ${type} wajib "MODE: REVIEW" (hanya membaca, laporan dikembalikan sebagai teks) atau "MODE: KERJA" (mengubah file di worktree sendiri, dengan isolation: "worktree").`;
  }

  const session = openSession(dataFolder(), input.session_id);
  for (const call of session.pendingCalls().filter((it) => it.type === type && it.mode !== mode)) {
    // The start event names only the type, so two modes of one type must not wait at the same time.
    if (Date.now() - call.time < CALL_WAIT_MS) return `Pemanggilan ${type} dengan mode lain belum dimulai. Tunggu sampai agent itu berjalan, lalu ulangi.`;
    session.dropCall(call);
  }

  const project = openProject(process.env.CLAUDE_PROJECT_DIR || input.cwd);
  if (mode === 'work') {
    const refusal = workRefusal({ type, isolation, project });
    if (refusal) return refusal;
  }
  const base = mode === 'work' ? { ...captureState(project), head: resolveObject(project.root, 'HEAD'), branch: currentBranch(project.root) } : null;
  session.registerCall(input.tool_use_id, { type, mode, project, base });
  return null;
}

try {
  const refusal = register(JSON.parse(readFileSync(0, 'utf8')));
  if (refusal) deny(refusal);
} catch (error) {
  process.stderr.write(`[Pembatasan akses hidup] Pendaftaran agent gagal: ${error.message}\n`);
  process.exitCode = 2;
}
