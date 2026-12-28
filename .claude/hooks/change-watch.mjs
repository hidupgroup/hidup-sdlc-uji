// SubagentStart and SubagentStop hook: ties a new agent to its registered call, then warns early
// about files changed outside its role and records the check of the skills it loaded. Proof that no file
// was changed outside the role comes from tools/periksa-gabung.mjs, not from this hook.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { TEAM_PREFIX, VIOLATION_LOG, canModify, describeAccess, openProject, readMap, worktreeRoot } from './access-rules.mjs';
import { changedFiles, resolveObject, uncommittedFiles } from './git.mjs';
import { tellAgent, tellUser } from './hook-output.mjs';
import { fileFingerprint } from './integrity.mjs';
import { dataFolder, findAgent, openSession, removeOldSessions, saveSkillRecord } from './session-store.mjs';
import { SKILL_LINE, checkSkillProof } from './skill-proof.mjs';
import { agentType } from './team.mjs';
import { appendViolation } from './violation-log.mjs';

const DATA = dataFolder();
const hash = (content) => createHash('sha256').update(content).digest('hex');

function logState(root) {
  const path = join(root, VIOLATION_LOG);
  const content = existsSync(path) ? readFileSync(path) : Buffer.alloc(0);
  return { size: content.length, hash: hash(content) };
}

/** Whether earlier entries of the violation log are untouched; new entries are allowed. */
function logOnlyGrew(root, before) {
  const path = join(root, VIOLATION_LOG);
  const content = existsSync(path) ? readFileSync(path) : Buffer.alloc(0);
  return hash(content.subarray(0, before.size)) === before.hash;
}

function snapshot(root) {
  return {
    root,
    commit: resolveObject(root, 'HEAD'),
    files: Object.fromEntries(uncommittedFiles(root).map((name) => [name, fileFingerprint(join(root, name))])),
  };
}

const takeSnapshots = (project, roots) => (project.commonGitDir ? [...new Set(roots)].map(snapshot) : null);

function changedSince(before, now, isMainCheckout) {
  const committed = before.commit === now.commit ? [] : changedFiles(before.root, before.commit, now.commit).map(({ path }) => path);
  // Commits in the main checkout are made by the main session while it merges; the merge
  // check compares them with the commit the main session knows.
  const settled = isMainCheckout && committed.length > 0 ? [] : [...Object.keys(before.files), ...committed];
  const candidates = new Set([...Object.keys(now.files), ...settled]);
  return [...candidates].filter((name) => before.files[name] !== fileFingerprint(join(before.root, name)));
}

/** Claims the newest call for this type. If different modes wait, the strictest one applies. */
function claimRegistration(session, { agent_id: id, agent_type: type }) {
  const calls = session.pendingCalls().filter((call) => call.type === type).sort((a, b) => b.time - a.time);
  const mixed = new Set(calls.map(({ mode }) => mode)).size > 1;
  const claimed = calls.find((call) => session.claimCall(call, id));
  if (!claimed) return null;
  return { ...claimed, mode: mixed ? 'review' : claimed.mode };
}

function contextFor(agent, onMain) {
  const skillLine = agent.type.startsWith(TEAM_PREFIX)
    ? ` Muat semua skill wajib di file agentmu dengan tool Skill sebelum bekerja. Baris pertama jawaban akhir wajib "${SKILL_LINE} <daftar>", juga sebelum baris "Model yang mengerjakan". Pemanggilan tool Skill di transkripmu dicocokkan dengan baris itu dan dengan daftar skill wajibmu; ketidakcocokan menahan penggabungan dan gerbang.`
    : '';
  if (agent.mode === 'review') {
    return `Kamu berjalan dalam mode review. Write, Edit, NotebookEdit, dan Bash ditolak. Kembalikan laporan lengkap sebagai teks di jawaban akhir; sesi utama menyimpannya tanpa perubahan.${skillLine}`;
  }
  return `Kamu berjalan dalam mode kerja. Tulis hanya di worktree ini: ${agent.root}. File yang boleh diubah: ${describeAccess(onMain.map, agent.type)}. Perubahan lain membuat penggabungan ditolak; laporkan kebutuhannya kepada sesi utama.${skillLine}`;
}

/** The agent's own worktree; the start event may still report the folder of the main session. */
function findWorktree(project, input) {
  const root = worktreeRoot(project, input.cwd);
  const expected = join(project.root, '.claude', 'worktrees', `agent-${input.agent_id}`);
  return root === project.root && existsSync(expected) ? worktreeRoot(project, expected) : root;
}

function start(input, project, onMain) {
  removeOldSessions(DATA);
  const session = openSession(DATA, input.session_id);
  const known = findAgent(DATA, input.agent_id);
  if (known) {
    // A resumed agent keeps its first registration, but its earlier skill check no longer covers its work.
    session.saveAgent({ ...known, id: input.agent_id, skillCheck: null });
    return;
  }
  const call = claimRegistration(session, input);
  const root = call?.mode === 'work' ? findWorktree(project, input) : project.root;
  const agent = {
    ...call,
    id: input.agent_id,
    type: input.agent_type,
    mode: call?.mode ?? null,
    project,
    root,
    started: Date.now(),
    stopped: null,
  };
  // Saved before the snapshots, so the mode is in force even if they fail.
  session.saveAgent(agent);
  if (agent.mode) tellAgent(contextFor(agent, onMain()));
  if (onMain() !== null) session.saveAgent({ ...agent, snapshots: takeSnapshots(project, [project.root, root]), log: logState(project.root) });
}

function findChanges({ before, now, map, project, session }) {
  const activities = session.activities().filter(({ time }) => time >= before.started);
  const byMainSession = new Set(activities.flatMap(({ paths }) => paths));
  const found = before.snapshots.flatMap((earlier) => {
    const isMainCheckout = earlier.root === project.root;
    const later = now.find(({ root }) => root === earlier.root) ?? snapshot(earlier.root);
    return changedSince(earlier, later, isMainCheckout)
      .filter((name) => before.mode === 'review' || !canModify(map, before.type, name))
      .filter((name) => !byMainSession.has(join(earlier.root, name)))
      .filter((name) => !(isMainCheckout && name === VIOLATION_LOG && logOnlyGrew(project.root, before.log)))
      .map((name) => ({ name: relative(project.root, join(earlier.root, name)), isMainCheckout }));
  });
  return { found, usedShell: activities.some(({ paths }) => paths.length === 0) };
}

function inspect({ before, now, map, project, session }) {
  const unclear = (note) => ({ status: 'Perlu diperiksa', files: [], note });
  if (!now) return unclear('Proyek bukan repositori git, sehingga perubahan tidak dapat diperiksa.');
  if (!before?.snapshots) return unclear('Keadaan awal agent tidak tercatat, sehingga perubahannya tidak dapat dibandingkan.');
  const { found, usedShell } = findChanges({ before, now, map, project, session });
  if (found.length === 0) return null;

  const files = found.map(({ name }) => name);
  const others = session.agents().filter(({ id, stopped }) => id !== before.id && (stopped === null || stopped > before.started)).map(({ type }) => type);
  const sources = [...new Set(others), ...(usedShell ? ['perintah shell sesi utama'] : [])];
  // The worktree belongs to this agent alone; only the shared checkout has other possible authors.
  if (sources.length === 0 || found.some(({ isMainCheckout }) => !isMainCheckout)) {
    return { status: 'Pelanggaran', files, note: 'File berubah selama agent ini bekerja dan berada di luar wewenangnya. Perubahan yang dibuat manusia pada saat yang sama juga dapat ikut tercatat.' };
  }
  return { status: 'Perlu diperiksa', files, note: `Asal perubahan belum pasti karena berjalan bersamaan: ${sources.join(', ')}.` };
}

async function stop(input, project, onMain) {
  if (onMain() === null) return;
  const session = openSession(DATA, input.session_id);
  const before = findAgent(DATA, input.agent_id);
  const agent = before ?? { id: input.agent_id, type: input.agent_type, mode: null, project, root: project.root, started: Date.now() };
  const messages = [];
  const record = (finding, what) => {
    messages.push(`${finding.status}: ${agent.type}, ${what}.`);
    return appendViolation(project.root, agent, finding);
  };
  // Recorded first, so a failing file comparison cannot drop it.
  if (agent.type.startsWith(TEAM_PREFIX)) {
    const skillFinding = await checkSkillProof(input);
    const entry = skillFinding ? record(skillFinding, 'bukti skill tidak cocok') : null;
    // Merges and gates are held without this record, so it is saved only after the finding is in the log.
    agent.skillCheck = { time: Date.now(), entry };
    session.saveAgent(agent);
    saveSkillRecord(DATA, agent.type, input.last_assistant_message ?? '', { ...agent.skillCheck, agentId: agent.id });
  }
  const now = takeSnapshots(project, [project.root, ...(existsSync(agent.root) ? [agent.root] : [])]);
  const finding = inspect({ before: before && { ...before, snapshots: before.snapshots?.filter(({ root }) => existsSync(root)) }, now, map: onMain().map, project, session });
  if (finding) record(finding, `${finding.files.length} file`);
  if (messages.length > 0) tellUser(`${messages.join(' ')} Lihat ${VIOLATION_LOG}.`);
  // An agent can stop more than once; the next comparison starts from this state.
  session.saveAgent({ ...agent, started: Date.now(), stopped: Date.now(), snapshots: now, log: logState(project.root) });
}

try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  input.agent_type = agentType(input.agent_type);
  if (input.agent_type) {
    const project = openProject(process.env.CLAUDE_PROJECT_DIR || input.cwd);
    let cached;
    const onMain = () => (cached === undefined ? (cached = readMap(project.root)) : cached);
    if (input.hook_event_name === 'SubagentStart') start(input, project, onMain);
    else await stop(input, project, onMain);
  }
} catch (error) {
  tellUser(`Pemeriksaan perubahan agent gagal: ${error.message}. Jangan gabungkan hasilnya sebelum periksa-gabung lolos.`);
}
