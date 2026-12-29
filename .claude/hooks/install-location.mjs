import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The folder that holds hooks/, agents/, and skills/: the plugin itself, or `.claude/` of a project with a copy. */
const HOME = dirname(dirname(fileURLToPath(import.meta.url)));

/**
 * Whether these hooks are the copy that tools/salurkan-ke-proyek.mjs puts in `.claude/` of a project. Only the folder
 * right above hooks/ counts: a plugin is also installed below `~/.claude/`, but there that folder is its version number.
 */
export const IS_PROJECT_COPY = basename(HOME) === '.claude';
