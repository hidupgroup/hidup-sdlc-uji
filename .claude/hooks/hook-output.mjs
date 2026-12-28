const PREFIX = '[Pembatasan akses hidup]';
const print = (output) => process.stdout.write(JSON.stringify(output));

export function deny(reason) {
  print({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `${PREFIX} ${reason}` } });
}

export const tellAgent = (text) => print({ hookSpecificOutput: { hookEventName: 'SubagentStart', additionalContext: `${PREFIX} ${text}` } });

export const tellUser = (text) => print({ systemMessage: `${PREFIX} ${text}` });
