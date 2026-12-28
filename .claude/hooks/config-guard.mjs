// ConfigChange hook for a project with an access map: settings and skills changed while a session runs are not
// loaded, and the change is written to the violation log.
//
// This is a warning, not a lock. It does not undo the change, so the next session loads it. Claude Code does not
// run it for scripts in .claude/hooks/, and shows its reason to nobody. The check on GitHub is what keeps a
// changed .claude/ out of main.
import { existsSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAP_FILE, openProject, pathInside, physicalPath, readMap } from './access-rules.mjs';
import { isSameAsCommit, knownMain, resolveObject } from './git.mjs';
import { appendViolation } from './violation-log.mjs';

const REASON = '[Pembatasan akses hidup] Perubahan pengaturan tidak dimuat selama sesi berjalan. Periksa perubahannya, lalu mulai sesi baru apabila memang diinginkan.';

const isRepository = ({ commonGitDir }) => commonGitDir !== null;
const isCopiedHere = (root) => physicalPath(fileURLToPath(import.meta.url)).startsWith(join(root, '.claude') + sep);

/** Without main the map cannot be read, which is not the same as a project without a map. */
function hasMap(project) {
  if (!isRepository(project)) return false;
  if (knownMain(project.root) === null) {
    return isCopiedHere(project.root) || existsSync(join(project.root, MAP_FILE)) || resolveObject(project.root, `HEAD:${MAP_FILE}`) !== null;
  }
  try {
    return readMap(project.root) !== null;
  } catch {
    // A broken map is still a map: the project uses the restrictions.
    return true;
  }
}

/** Whether the changed file or folder is the version on main, for example after a switch of branches. */
function isFromMain(root, path) {
  const main = knownMain(root);
  return main !== null && path !== null && isSameAsCommit(root, main, path);
}

function record(root, { source, file_path: file, session_id: session }) {
  const path = file ? pathInside(root, physicalPath(file)) : null;
  if (isFromMain(root, path)) return;
  appendViolation(root, { type: 'sesi ini', id: session ?? 'tidak diketahui' }, {
    status: 'Perlu diperiksa',
    files: file ? [path ?? 'di luar folder proyek'] : [],
    note: `Pengaturan berubah selama sesi berjalan (${source ?? 'sumber tidak diketahui'}). Perubahan tidak dimuat di sesi ini, tetapi tetap ada di file dan berlaku di sesi berikutnya. Yang mengubahnya bisa agent, manusia, atau git.`,
  });
}

const input = JSON.parse(readFileSync(0, 'utf8'));
const project = openProject(process.env.CLAUDE_PROJECT_DIR || input.cwd);
if (hasMap(project)) {
  // Answered first, so a log that cannot be written does not let the change through.
  process.stdout.write(JSON.stringify({ decision: 'block', reason: REASON }));
  try {
    record(project.root, input);
  } catch (error) {
    process.stderr.write(`Catatan pelanggaran tidak dapat ditulis: ${error.message}\n`);
  }
}
