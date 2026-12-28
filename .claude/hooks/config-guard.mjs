// ConfigChange hook: settings and skills changed while a session runs are not loaded in a project
// with an access map, so an agent cannot switch off the hooks or the sandbox.
import { readFileSync } from 'node:fs';
import { openProject, readMap } from './access-rules.mjs';

function hasMap(folder) {
  try {
    return readMap(openProject(folder).root) !== null;
  } catch {
    // A broken map is still a map: the project uses the restrictions.
    return true;
  }
}

const input = JSON.parse(readFileSync(0, 'utf8'));
if (hasMap(process.env.CLAUDE_PROJECT_DIR || input.cwd)) {
  process.stdout.write(JSON.stringify({
    decision: 'block',
    reason: '[Pembatasan akses hidup] Perubahan pengaturan tidak dimuat selama sesi berjalan. Periksa perubahannya, lalu mulai sesi baru apabila memang diinginkan.',
  }));
}
