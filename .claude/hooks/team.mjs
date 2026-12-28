import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TEAM_PREFIX } from './access-rules.mjs';

/** The agent files next to the hooks: in the plugin, or in `.claude/` of a project with a copy. */
export const AGENTS_FOLDER = fileURLToPath(new URL('../agents', import.meta.url));

export const teamRoles = () => readdirSync(AGENTS_FOLDER).filter((name) => name.endsWith('.md')).map((name) => name.slice(0, -'.md'.length));

/** The full name of an agent. Copied into a project, a team agent has no prefix, because Claude Code reserves ":" for plugins. */
export function agentType(name) {
  if (!name || name.startsWith(TEAM_PREFIX)) return name;
  return teamRoles().includes(name) ? TEAM_PREFIX + name : name;
}
