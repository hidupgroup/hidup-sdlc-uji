// ConfigChange hook for a project with an access map: settings and skills changed while a session runs are not
// loaded, and the change is written to the violation log.
//
// This is a warning, not a lock. It does not undo the change, so the next session loads it. Claude Code does not
// run it for scripts in .claude/hooks/, and shows its reason to nobody. The check on GitHub is what keeps a
// changed .claude/ out of main.
import { readFileSync } from 'node:fs';
import { hasMap, openProject, pathInside, physicalPath } from './access-rules.mjs';
import { isSameAsCommit, knownMain } from './git.mjs';
import { appendViolation } from './violation-log.mjs';

const REASON = '[Pembatasan akses hidup] Perubahan pengaturan tidak dimuat selama sesi berjalan. Periksa perubahannya, lalu mulai sesi baru apabila memang diinginkan.';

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
