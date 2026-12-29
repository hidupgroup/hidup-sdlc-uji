// Finds secrets in text and in file names (CR-002 4.4). Reports only the kind and the line, never the value,
// because the log of a public repository can be read by everyone.

const LOCAL_HOST = '(?:localhost|127\\.0\\.0\\.1|\\[::1\\])(?![\\w.-])';

const RULES = {
  'kunci privat': /-----BEGIN (?:[A-Z0-9]{1,20} ){0,3}PRIVATE KEY(?: BLOCK)?-----/,
  'kunci akses AWS': /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  'kunci rahasia AWS': /aws_?secret_?(?:access_?)?key["']?\s{0,5}[:=]\s{0,5}["']?[A-Za-z0-9/+]{40}(?![A-Za-z0-9/+])/i,
  'token GitHub': /\b(?:gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{50})/,
  'token GitLab': /\bglpat-[\w-]{20}/,
  'token Slack': /\bxox[abeoprs]-[A-Za-z0-9-]{10}|\bxapp-\d-[A-Za-z0-9-]{10}/,
  'webhook Slack': /hooks\.slack\.com\/(?:services|workflows)\/[A-Za-z0-9/]{20}/,
  'kunci Stripe': /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{20}|\bwhsec_[A-Za-z0-9]{24}/,
  'kunci Anthropic': /\bsk-ant-[\w-]{20}/,
  'kunci OpenAI': /\bsk-(?:proj|svcacct|admin)-[\w-]{20}|\bsk-[A-Za-z0-9]{48}\b/,
  'kunci Google': /\bAIza[\w-]{35}|\bGOCSPX-[\w-]{28}/,
  'token npm': /\bnpm_[A-Za-z0-9]{36}|:_(?:authToken|auth|password)\s{0,5}=\s{0,5}["']?[A-Za-z0-9+/=_-]{10}/,
  'token PyPI': /\bpypi-AgEIcHlwaS5vcmc[\w-]{40}/,
  'kunci SendGrid': /\bSG\.[\w-]{22}\.[\w-]{43}/,
  'token Telegram': /\b\d{8,10}:AA[\w-]{33}/,
  'kunci Supabase': /\bsb_secret_[\w-]{20}|\bsbp_[0-9a-f]{40}/,
  'kunci Midtrans': /\bMid-server-[\w-]{20}/,
  'kunci Xendit': /\bxnd_(?:production|development)_[A-Za-z0-9]{20}/,
  'JSON Web Token': /\beyJ[\w-]{10,4000}\.eyJ[\w-]{10,8000}\.[\w-]{20}/,
  'alamat basis data dengan kata sandi': new RegExp(
    `\\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\\+srv)?|rediss?|amqps?)://[^\\s:@/'"]{0,100}:(?![$<{%*])[^\\s:@/'"]{3,200}@(?!${LOCAL_HOST})`,
  ),
};

// Starts at the "@" and looks back, because a pattern that starts at the name takes hours on a large file without one.
const EMAIL = /(@|%40)(?<=([\w.%+-]{1,64})\1)((?:[a-z0-9-]{1,63}\.){1,8}[a-z]{2,24})(?![\w-])/gi;
// Addresses of nobody: names reserved for examples, senders that take no mail, the user name in a git address,
// labels of Kotlin such as this@Activity.finish(), and files such as logo@2x.png.
const NOBODY = /^(?:no-?reply|git|this|super|return|break|continue)@|[@.](?:example\.(?:com|net|org)|example|test|invalid|noreply\.github\.com|service)$|@[^.]+\.(?:png|jpe?g|gif|webp|svg|avif|heic|pdf)$/i;
// The part before the "@" in the address of a server, such as https://key@host, is a user name or a key.
const SERVER_LOGIN = /:\/\/(?:[^\s/@]{0,100}:)?$/;

/** The places of the email addresses in a text that can belong to a person. */
function findEmails(text) {
  return [...text.matchAll(EMAIL)].flatMap(({ index, 0: found, 1: sign, 2: name, 3: domain }) => {
    const start = index - name.length;
    if (NOBODY.test(`${name}@${domain}`) || (sign === '@' && SERVER_LOGIN.test(text.slice(Math.max(0, start - 110), start)))) return [];
    return [{ start, end: index + found.length }];
  });
}

/** Whether a text holds an email address that can belong to a person. */
export const hasEmail = (text) => findEmails(text).length > 0;

/** The text without those addresses, because everyone can read the log of a public repository. */
export function maskEmails(text) {
  let result = '';
  let done = 0;
  for (const { start, end } of findEmails(text)) {
    if (start >= done) result += `${text.slice(done, start)}<alamat email>`;
    done = end;
  }
  return result + text.slice(done);
}

const EXAMPLE_ENVIRONMENT = /^\.env\.(?:example|sample|template|dist)$/;
const SECRET_NAMES = [/^\.env(?:\..+)?$/, /^id_(?:rsa|dsa|ecdsa|ed25519)$/, /\.(?:p12|pfx|p8|jks|keystore|ppk|kdbx)$/, /^\.(?:netrc|pgpass)$/];

/** The kinds of secrets in a text with their line numbers; at most one finding per kind and line. */
export function findSecrets(text) {
  // UTF-16 files read as UTF-8 have a NUL between the letters, which would hide every pattern.
  return text.replaceAll('\0', '').split('\n').flatMap((content, index) => Object.entries(RULES)
    .filter(([, pattern]) => pattern.test(content))
    .map(([rule]) => ({ rule, line: index + 1 })));
}

/** Whether a file holds secrets by its name, such as .env or a key store. */
export function isSecretFile(path) {
  const name = path.split('/').at(-1).toLowerCase();
  return !EXAMPLE_ENVIRONMENT.test(name) && SECRET_NAMES.some((pattern) => pattern.test(name));
}
