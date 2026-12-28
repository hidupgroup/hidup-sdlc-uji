// Runs Gitleaks on the files and messages of a pull request (CR-002 K10 G), next to the patterns of pindai-rahasia.mjs.
//
// Every version of a file is written to an empty folder under its own number and scanned there, never executed.
// Scanning files instead of the git history also covers merge commits, and no .gitattributes, .gitleaks.toml, or
// .gitleaksignore of the project can hide something from it.
//
// Gitleaks ends with "nothing found" for a file it skipped, so what it skips is handled here:
// - names on its allowlist, such as package-lock.json: every file is also scanned as isi.txt;
// - a first line that looks like a program or a document: that copy starts with an empty line;
// - archives: periksa-pr.mjs refuses them, except an official gradle-wrapper.jar. PDF, Office, and other binary files hold text that no
//   scanner here reads: named in the result.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, relative, sep } from 'node:path';

// Gitleaks itself uses code 1 for errors, so found secrets get another code.
const FOUND = 9;
const MAX_MILLISECONDS = 300_000;
// Some rules need the real name, such as .tf or nuget.config.
const REAL_NAME = 'asli';
const PLAIN_NAME = 'netral';

const ARCHIVE_NAME = /\.(?:zip|tar|t[gbx]z|tbz2|tzst|gz|bz2|xz|zst|lz4?|br|sz|zz|7z|rar|jar|war|aar|apk|aab|ipa|whl|gem|nupkg)$/i;
const DOCUMENT_NAME = /\.(?:pdf|docx?|xlsx?|pptx?|od[tsp])$/i;
const ARCHIVE_STARTS = ['504b0304', '504b0506', '504b0708', '1f8b', '425a68', 'fd377a585a00', '28b52ffd', '04224d18', '377abcaf271c', '526172211a07', '213c617263683e0a', 'edabeedb', '4d534346'];
const PDF_START = '%PDF-';
// Git uses the same rule: a file with a zero byte near its start is binary.
const BINARY_SAMPLE = 8000;
// Android projects need this one archive, in the root or, with Flutter, in android/. Other places are refused (CR-002 K12, K13). Its official checksums are locked here and only change with a plugin
// release, after the Security & Privacy Engineer compared them with the source (CR-002 K12).
export const GRADLE_WRAPPERS = ['gradle/wrapper/gradle-wrapper.jar', 'android/gradle/wrapper/gradle-wrapper.jar'];
const GRADLE_CHECKSUMS = new URL('gradle-wrapper-sha256.json', import.meta.url);
const TAR_MARK = { at: 257, text: 'ustar' };

/** Whether a scanner may miss text in the file: PDF, Office, and any other binary file, whatever its name says. */
export const isUnreadable = (path, bytes) => DOCUMENT_NAME.test(path)
  || bytes.subarray(0, PDF_START.length).toString('latin1') === PDF_START || bytes.subarray(0, BINARY_SAMPLE).includes(0);

/** Whether a file is an archive, by its name or by its first bytes. Office files are zip files, but no archive here. */
export function isArchive(path, bytes) {
  if (DOCUMENT_NAME.test(path)) return false;
  const start = bytes.subarray(0, 8).toString('hex');
  return ARCHIVE_NAME.test(path) || ARCHIVE_STARTS.some((mark) => start.startsWith(mark))
    || bytes.subarray(TAR_MARK.at, TAR_MARK.at + TAR_MARK.text.length).toString('latin1') === TAR_MARK.text;
}

/** Whether a file is the Gradle wrapper exactly as Gradle published it. Fails when the list cannot be read. */
export const isOfficialGradleWrapper = (path, bytes) => GRADLE_WRAPPERS.includes(path)
  && Object.hasOwn(JSON.parse(readFileSync(GRADLE_CHECKSUMS, 'utf8')).sha256, createHash('sha256').update(bytes).digest('hex'));

/** Without variables such as GITLEAKS_CONFIG, which would replace the rules. */
const environment = () => ({ PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR ?? '' });

function scan(program, folder, report, timeout) {
  try {
    // The time limit is kept here: with its own --timeout, Gitleaks stops halfway and still reports success.
    execFileSync(program, [
      'dir', folder, '--no-banner', '--no-color', '--log-level=error', '--redact=100', '--ignore-gitleaks-allow',
      '--max-archive-depth=0', `--gitleaks-ignore-path=${folder}`,
      '--report-format=json', `--report-path=${report}`, `--exit-code=${FOUND}`,
    ], { cwd: folder, env: environment(), stdio: ['ignore', 'ignore', 'pipe'], timeout, killSignal: 'SIGKILL' });
  } catch (error) {
    if (error.status !== FOUND) throw new Error(`Gitleaks tidak selesai (${error.status === null || error.status === undefined ? error.code ?? error.signal : `kode ${error.status}`})`);
  }
  // Read in both cases: a scan that ended without its report was not a scan.
  return JSON.parse(readFileSync(report, 'utf8')) ?? [];
}

/** Collects texts and files with where they come from, and tells which of them hold secrets. */
export function openGitleaks(program, { timeout = MAX_MILLISECONDS } = {}) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'hidup-gitleaks-')));
  const folder = join(base, 'isi');
  mkdirSync(folder);
  const sources = [];
  const write = (number, kind, name, content) => {
    const place = join(folder, String(number), kind);
    mkdirSync(place, { recursive: true });
    writeFileSync(join(place, name), content, { mode: 0o600 });
  };
  return {
    /** Only the last part of the path is used: Gitleaks skips whole folders such as node_modules. */
    add(source, path, content) {
      const number = sources.push(source) - 1;
      write(number, REAL_NAME, basename(path), content);
      write(number, PLAIN_NAME, 'isi.txt', Buffer.concat([Buffer.from('\n'), Buffer.from(content)]));
    },
    count: () => sources.length,
    /** One entry per kind of secret, source, and line. The value itself is never read from the report. */
    findings() {
      const found = new Map();
      for (const { RuleID: rule, StartLine: start, File: file } of scan(program, folder, join(base, 'laporan.json'), timeout)) {
        const [number, kind] = relative(folder, file).split(sep);
        const source = /^\d+$/.test(number) ? sources[Number(number)] : undefined;
        if (source === undefined) throw new Error('laporan Gitleaks menyebut file yang tidak dikirim');
        const line = Number(start) - (kind === PLAIN_NAME ? 1 : 0);
        found.set(`${number} ${line} ${rule}`, { source, rule: String(rule), line });
      }
      return [...found.values()];
    },
    close: () => rmSync(base, { recursive: true, force: true }),
  };
}
