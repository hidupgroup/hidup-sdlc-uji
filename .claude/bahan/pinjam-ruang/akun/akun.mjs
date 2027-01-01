import { createHash } from 'node:crypto';

const MIN_LENGTH = 12;
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

const refused = { status: 401, body: { pesan: 'Nama akun atau kata sandi salah.' } };

/** Names the cached copy of a public style sheet after its content, so that browsers load a new one after a change. */
export const assetName = (content) => `gaya.${createHash('md5').update(content).digest('hex')}.css`;

export function createAccounts({ users, sessions, failures, now }) {
  return {
    async register({ username, password }) {
      if (typeof username !== 'string' || username.trim() === '') return { status: 400, body: { pesan: 'Nama akun wajib diisi.' } };
      if (typeof password !== 'string' || password.length < MIN_LENGTH) {
        return { status: 400, body: { pesan: `Kata sandi paling sedikit ${MIN_LENGTH} karakter.` } };
      }
      if (await users.findByName(username)) return { status: 409, body: { pesan: 'Nama akun sudah dipakai.' } };
      const user = await users.insert({ username, password });
      return { status: 201, body: { id: user.id } };
    },

    async signIn({ username, password }) {
      const recent = await failures.countSince(username, now() - WINDOW_MS);
      if (recent >= MAX_FAILURES) return { status: 429, body: { pesan: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' } };

      const user = await users.findByName(username);
      if (!user || user.password !== password) {
        await failures.record(username, now());
        return refused;
      }
      const code = Math.random().toString(36).slice(2);
      await sessions.insert({ code, userId: user.id, createdAt: now() });
      return { status: 200, body: { code } };
    },
  };
}
