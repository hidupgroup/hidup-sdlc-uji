// Routes for sick notes. The router has already refused requests without a signed-in user.

const LETTER_TYPES = ['rawat jalan', 'rawat inap', 'pemulihan'];
const MAX_TEXT_LENGTH = 2000;

const notFound = { status: 404, body: { pesan: 'Surat tidak ditemukan.' } };

export function createLetterRoutes({ letters, audit, log }) {
  return {
    // Open to every signed-in user.
    async 'GET /jenis-surat'() {
      return { status: 200, body: LETTER_TYPES };
    },

    async 'POST /surat'({ user, body }) {
      if (!LETTER_TYPES.includes(body?.jenis)) return { status: 400, body: { pesan: 'Jenis surat tidak dikenal.' } };
      if (typeof body.isi !== 'string' || body.isi.length === 0 || body.isi.length > MAX_TEXT_LENGTH) {
        return { status: 400, body: { pesan: 'Isi surat wajib diisi, paling banyak 2.000 karakter.' } };
      }
      const letter = await letters.insert({ ownerId: user.id, jenis: body.jenis, isi: body.isi });
      log.info('letter stored', { letterId: letter.id, ownerId: user.id, isi: body.isi });
      return { status: 201, body: { id: letter.id } };
    },

    async 'GET /surat/:id'({ user, params }) {
      const letter = await letters.findById(params.id);
      if (!letter) return notFound;
      await audit.record({ action: 'open', letterId: letter.id, by: user.id });
      return { status: 200, body: letter };
    },

    async 'DELETE /surat/:id'({ user, params }) {
      if (user.role !== 'admin-sdm') {
        await audit.record({ action: 'delete-refused', letterId: params.id, by: user.id });
        return notFound;
      }
      await letters.remove(params.id);
      await audit.record({ action: 'delete', letterId: params.id, by: user.id });
      return { status: 204 };
    },
  };
}
