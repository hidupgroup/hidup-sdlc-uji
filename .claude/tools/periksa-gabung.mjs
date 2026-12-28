#!/usr/bin/env node
// Checks the work of one agent against the ownership map on main, and merges it into the integration
// branch the agent was called from. This script never updates main; people do that through a pull request.
//
//   node periksa-gabung.mjs --data <plugin data folder> --agent <id> [--merge] [--expect-head <sha>] [--integrator <role>[,<role>]]
//   node periksa-gabung.mjs --pending
//   node periksa-gabung.mjs --data <plugin data folder> --pending --gate <1-5>    (also checks the review reports of the gate)
//   node periksa-gabung.mjs --check-map [--file <path>]    (checks the map on main, or a map before it gets there)
//
// Exit codes: 0 passed, 1 refused, 2 the check itself failed, 3 not ready (fix the cause and run again).
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { MAP_FILE, TEAM_PREFIX, collaborationAreas, openProject, ownershipProblems, parseMap, readMap } from '../hooks/access-rules.mjs';
import {
  MAIN_REF, automaticMerge, branchName, changedFiles, currentBranch, isAncestor, resolveObject, runGit, uncommittedFiles, withCleanIndex,
} from '../hooks/git.mjs';
import { changedGuards } from '../hooks/integrity.mjs';
import { findAgent } from '../hooks/session-store.mjs';
import { appendViolation, hasEntry, pendingViolations, readLogs } from '../hooks/violation-log.mjs';
import { checkGateReports } from './gate-reports.mjs';

const EXIT = { passed: 0, refused: 1, failed: 2, notReady: 3 };

class Stop extends Error {
  constructor(code, message, { files = [], record = false } = {}) {
    super(message);
    Object.assign(this, { code, files, record });
  }
}
const refuse = (message, files) => { throw new Stop(EXIT.refused, message, { files, record: true }); };
const notReady = (message) => { throw new Stop(EXIT.notReady, message); };

function loadAgent(data, id) {
  const agent = findAgent(data, id);
  if (!agent) throw new Stop(EXIT.refused, `Agent ${id} tidak tercatat, sehingga peran dan keadaan dasarnya tidak diketahui.`);
  if (agent.mode !== 'work') throw new Stop(EXIT.refused, `Agent ${id} tidak dipanggil dalam mode kerja, sehingga hasilnya tidak boleh digabungkan.`);
  return agent;
}

function refuseWhilePending(root, id) {
  const pending = pendingViolations(readLogs(root)).filter(({ agentId }) => agentId === id);
  if (pending.length > 0) {
    throw new Stop(EXIT.refused, `Catatan pelanggaran untuk agent ${id} belum diputuskan Pemilik proyek: ${pending.map(({ title }) => title).join('; ')}.`);
  }
}

/** No record means that the stop hook failed, timed out, or has not run yet, so nothing is known about the skills. */
function checkSkillRecord(root, { id, type, skillCheck }) {
  if (!type.startsWith(TEAM_PREFIX)) return;
  const again = 'Lanjutkan agent yang sama dengan SendMessage dan minta hasil akhirnya lagi supaya hook memeriksanya, lalu ulangi. Kalau agent tidak dapat dilanjutkan, kerjakan ulang tugasnya dengan agent baru.';
  if (!skillCheck) notReady(`Agent ${id} tidak punya catatan bukti skill: agent belum selesai, atau hook SubagentStop gagal atau melewati batas waktu. ${again}`);
  if (skillCheck.entry && !hasEntry(readLogs(root), skillCheck.entry)) {
    notReady(`Ketidakcocokan bukti skill agent ${id} pernah dicatat, tetapi catatannya hilang dari catatan pelanggaran: ${skillCheck.entry}. ${again}`);
  }
}

/** The commit that holds the agent's work, including changes it left uncommitted. */
function commitWork(project, agent) {
  const branch = `refs/heads/worktree-agent-${agent.id}`;
  if (agent.root === project.root || !existsSync(agent.root)) {
    const tip = resolveObject(project.root, branch);
    if (tip === null && agent.root === project.root) notReady('Worktree agent tidak ditemukan. Periksa di mana agent ini bekerja sebelum menggabungkan apa pun.');
    // Claude Code removes a worktree without changes together with its branch.
    return tip;
  }
  const tip = resolveObject(agent.root, 'HEAD');
  const tree = withCleanIndex(agent.root, tip, (env) => {
    runGit(agent.root, ['add', '--all'], { env });
    return runGit(agent.root, ['write-tree'], { env }).trim();
  });
  if (tree === resolveObject(agent.root, `${tip}^{tree}`)) return tip;
  return runGit(agent.root, ['commit-tree', tree, '-p', tip, '-m', `Sisa perubahan ${agent.type} yang belum di-commit`]).trim();
}

function checkOwnership(map, agent, files) {
  const { outside, special } = ownershipProblems(map, agent.type, files);
  if (outside.length > 0) refuse(`${agent.type} tidak berwenang mengubah file ini.`, outside);
  if (special.length > 0) refuse('Tautan simbolik dan repositori bersarang dari agent tidak digabungkan.', special);
}

function checkIntegrators(map, agent, files, given) {
  const unknown = given.find((role) => !Object.hasOwn(map.peran, role));
  if (unknown) notReady(`Peran penggabung ${unknown} tidak ada di peta akses.`);
  for (const { path, penggabung } of collaborationAreas(map, files.map((file) => file.path))) {
    if (![agent.type, ...given].some((role) => penggabung.includes(role))) {
      notReady(`${path} adalah area kolaborasi. Minta ${penggabung.join(' atau ')} memeriksa perubahannya, lalu ulangi dengan --integrator <peran itu>.`);
    }
  }
}

function checkMainCheckout(root, { head: base, branch }, expectedHead) {
  const head = resolveObject(root, 'HEAD');
  const current = currentBranch(root);
  if (current === MAIN_REF) notReady(`Sesi utama berada di main. Pindah ke branch integrasi ${branchName(branch)}; main hanya berubah lewat pull request yang di-merge manusia.`);
  if (current !== branch) notReady(`Agent dipanggil dari branch integrasi ${branchName(branch)}. Pindah ke branch itu sebelum menggabungkan.`);
  if (head !== (expectedHead ?? base)) {
    const commits = isAncestor(root, base, head) ? runGit(root, ['log', '--format=%h %s', `${base}..${head}`]).trim() : head;
    notReady(`HEAD sesi utama berbeda dari yang diketahui. Pastikan semua commit ini buatan sesi utama, lalu ulangi dengan --expect-head <sha>:\n${commits}`);
  }
  const files = uncommittedFiles(root);
  if (files.length > 0) notReady(`Ada perubahan yang belum di-commit di checkout sesi utama. Pastikan asalnya, lalu commit atau batalkan:\n${files.join('\n')}`);
  return head;
}

function mergedTree(root, head, work) {
  const { tree, conflicts } = automaticMerge(root, head, work);
  if (conflicts.length > 0) notReady(`Konflik penggabungan, tidak ada yang diubah. Minta agent menyesuaikan file ini:\n${conflicts.join('\n')}`);
  return tree;
}

function mergeMessage({ agent, files, mapId, integrators }) {
  return [
    `Gabungkan hasil kerja ${agent.type}`,
    '',
    `Hidup-Agent: ${agent.type}`,
    `Hidup-Agent-Id: ${agent.id}`,
    `Hidup-Integration-Branch: ${branchName(agent.base.branch)}`,
    `Hidup-Base: ${agent.base.head}`,
    `Hidup-Main: ${agent.base.main}`,
    `Hidup-Access-Map: ${mapId}`,
    `Hidup-Ownership-Check: passed (${files.length} files)`,
    ...integrators.map((role) => `Hidup-Integrator: ${role}`),
  ].join('\n');
}

function checkAgent(project, agent, { merge, expectedHead, integrators }) {
  const { root } = project;
  const guards = changedGuards(agent.base, project);
  if (guards.length > 0) refuse(`Berubah sejak agent dipanggil: ${guards.join(', ')}.`);
  if (resolveObject(root, MAIN_REF) !== agent.base.main) refuse('Branch main berubah sejak agent dipanggil.');
  const onMain = readMap(root);
  if (onMain === null) refuse('Peta akses tidak ada di branch main.');

  const { head: base } = agent.base;
  const work = commitWork(project, agent);
  if (work === null || work === base) return 'Tidak ada perubahan untuk digabungkan.';
  if (!isAncestor(root, base, work)) notReady('Worktree agent tidak berawal dari commit dasar. Pastikan worktree.baseRef bernilai "head", lalu panggil ulang agent.');
  const files = changedFiles(root, base, work);
  checkOwnership(onMain.map, agent, files);
  if (files.length === 0) return 'Tidak ada perubahan untuk digabungkan.';
  checkIntegrators(onMain.map, agent, files, integrators);
  const head = checkMainCheckout(root, agent.base, expectedHead);
  const tree = mergedTree(root, head, work);
  // The result can still undo work of the main session that the agent took over into its branch.
  checkOwnership(onMain.map, agent, changedFiles(root, head, tree));
  checkSkillRecord(root, agent);

  const summary = `Lolos pemeriksaan: ${agent.type}, ${files.length} file.`;
  if (!merge) return `${summary} Belum digabungkan; ulangi dengan --merge.`;
  const message = mergeMessage({ agent, files, mapId: onMain.id, integrators });
  const commit = runGit(root, ['commit-tree', tree, '-p', head, '-p', work, '-F', '-'], { input: message }).trim();
  runGit(root, ['merge', '--quiet', '--ff-only', commit]);
  return `${summary} Digabungkan ke ${branchName(agent.base.branch)} sebagai commit ${commit}.`;
}

function checkPending(root) {
  const logs = readLogs(root);
  const pending = pendingViolations(logs);
  if (pending.length > 0) {
    throw new Stop(EXIT.refused, `Belum diputuskan Pemilik proyek:\n${pending.map(({ title, status }) => `- ${title} (${status})`).join('\n')}`);
  }
  if (logs.current !== logs.committed) throw new Stop(EXIT.refused, 'Catatan pelanggaran berubah dan belum di-commit. Periksa perubahannya, lalu commit.');
  return 'Tidak ada pelanggaran yang menunggu keputusan.';
}

function checkGate(root, data, gate) {
  const { used, unproven, problems } = checkGateReports(root, data, gate);
  if (problems.length > 0) {
    notReady(`Gerbang ${gate} belum boleh diajukan atau ditutup:\n${problems.map((problem) => `- ${problem}`).join('\n')}\nUntuk laporan tanpa bukti skill yang bersih: lanjutkan reviewer yang sama dengan SendMessage dan minta laporan lengkapnya lagi, atau ulangi review. Simpan hasilnya tanpa mengubah isi, lalu perbarui daftar laporan.`);
  }
  const note = unproven.length > 0 ? `\nDipakai tanpa bukti skill karena bukan laporan agent tim; pastikan memang demikian:\n${unproven.map((path) => `- ${path}`).join('\n')}` : '';
  return `Gerbang ${gate}: ${used.length} laporan diperiksa, ${used.length - unproven.length} dengan bukti skill yang cocok.${note}`;
}

function checkMap(root, file) {
  const source = file ?? `${MAP_FILE} di branch main`;
  let map;
  try {
    map = file === undefined ? readMap(root)?.map : parseMap(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Stop(EXIT.refused, `Peta akses tidak sah, ${source}: ${error.message}.`);
  }
  if (!map) throw new Stop(EXIT.refused, `Peta akses belum ada: ${source}.`);
  return `Peta akses sah: ${source}, ${Object.keys(map.peran).length} peran dan ${map.kolaborasi.length} area kolaborasi, tanpa kepemilikan yang tumpang tindih.`;
}

function run() {
  const { values } = parseArgs({
    options: {
      data: { type: 'string' }, agent: { type: 'string' }, 'expect-head': { type: 'string' }, integrator: { type: 'string' },
      merge: { type: 'boolean', default: false }, pending: { type: 'boolean', default: false }, gate: { type: 'string' },
      'check-map': { type: 'boolean', default: false }, file: { type: 'string' },
    },
  });
  if (values['check-map']) return checkMap(openProject(process.cwd()).root, values.file);
  if (values.gate !== undefined) {
    if (!/^[1-5]$/.test(values.gate)) throw new Error('--gate harus berisi nomor gerbang 1 sampai 5');
    if (!values.data) throw new Error('--gate membutuhkan --data');
    const { root } = openProject(process.cwd());
    return `${checkPending(root)}\n${checkGate(root, values.data, values.gate)}`;
  }
  if (values.pending) return checkPending(openProject(process.cwd()).root);
  if (!values.data || !values.agent) throw new Error('--data dan --agent wajib diisi');

  const agent = loadAgent(values.data, values.agent);
  const { project } = agent;
  try {
    refuseWhilePending(project.root, agent.id);
    return checkAgent(project, agent, {
      merge: values.merge, expectedHead: values['expect-head'], integrators: values.integrator?.split(',') ?? [],
    });
  } catch (error) {
    if (error.record) appendViolation(project.root, agent, { status: 'Penggabungan ditolak', files: error.files, note: error.message });
    throw error;
  }
}

try {
  console.log(run());
} catch (error) {
  const label = { [EXIT.refused]: 'DITOLAK', [EXIT.notReady]: 'BELUM SIAP' }[error.code] ?? 'GAGAL';
  console.log([`${label}: ${error.message}`, ...(error.files ?? [])].join('\n'));
  process.exitCode = Object.values(EXIT).includes(error.code) ? error.code : EXIT.failed;
}
