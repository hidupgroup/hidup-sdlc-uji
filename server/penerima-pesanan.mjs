import { createHmac, timingSafeEqual } from 'node:crypto';

const MAX_BODY_BYTES = 65_536;
const MAX_CLOCK_DIFFERENCE_MS = 300_000;
const MAX_TOTAL = 100_000_000;
const MIN_ADDRESS_LENGTH = 10;
const MAX_ADDRESS_LENGTH = 300;

// The same text for a bad time and a bad signature, so a caller cannot learn which one was wrong.
const UNVERIFIED = 'Permintaan tidak dapat diverifikasi. Periksa waktu dan tanda tangannya, lalu kirim ulang.';

const FIELD_RULES = {
  nomor_pesanan: (value) => typeof value === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(value),
  telepon: (value) => typeof value === 'string' && /^\+?[0-9]{8,15}$/.test(value),
  alamat: isValidAddress,
  total: (value) => Number.isInteger(value) && value >= 1 && value <= MAX_TOTAL,
};

function isValidAddress(value) {
  if (typeof value !== 'string') return false;
  const { length } = [...value.trim()];
  return length >= MIN_ADDRESS_LENGTH && length <= MAX_ADDRESS_LENGTH;
}

const isRecentTime = (time, nowMs) => /^[0-9]+$/.test(time ?? '') && Math.abs(nowMs - Number(time) * 1000) <= MAX_CLOCK_DIFFERENCE_MS;

function isSignedBy(secret, { time, rawBody, signature }) {
  const expected = Buffer.from(createHmac('sha256', secret).update(`${time}.${rawBody}`).digest('hex'));
  const received = Buffer.from(signature ?? '');
  // timingSafeEqual throws on different lengths; the length of a SHA-256 signature is public.
  return received.length === expected.length && timingSafeEqual(received, expected);
}

function parseObject(rawBody) {
  try {
    const value = JSON.parse(rawBody);
    return typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    // Not logged: a JSON error message quotes the body, which holds personal data.
    return null;
  }
}

/** Receives one signed order from the shop, according to contract v1.0 of the order receiver. */
export async function receiveOrder({ headers, rawBody }, { secret, now, store, log }) {
  // Anyone can compute a signature made with an empty key.
  if (!secret) throw new Error('The secret for order signatures is not configured.');

  const refuse = (status, reason, body) => {
    log.info('order refused', { status, reason, ...(body.kolom && { kolom: body.kolom }) });
    return { status, body };
  };

  if (Buffer.byteLength(rawBody) > MAX_BODY_BYTES) {
    return refuse(413, 'body too large', { pesan: 'Kiriman terlalu besar. Batasnya 65.536 byte.' });
  }

  const time = headers['x-waktu'];
  if (!isRecentTime(time, now())) return refuse(401, 'time', { pesan: UNVERIFIED });
  if (!isSignedBy(secret, { time, rawBody, signature: headers['x-tanda-tangan'] })) {
    return refuse(401, 'signature', { pesan: UNVERIFIED });
  }

  const received = parseObject(rawBody);
  if (!received) return refuse(400, 'not a JSON object', { pesan: 'Isi kiriman harus berupa objek JSON.' });

  const kolom = Object.keys(FIELD_RULES).filter((field) => !FIELD_RULES[field](received[field]));
  if (kolom.length > 0) {
    return refuse(400, 'invalid fields', { pesan: `Kolom tidak sah: ${kolom.join(', ')}.`, kolom });
  }

  const { nomor_pesanan, telepon, alamat, total } = received;
  return storeOrder({ nomor_pesanan, telepon, alamat: alamat.trim(), total }, { store, log });
}

async function storeOrder(order, { store, log }) {
  const { nomor_pesanan } = order;
  let isNew;
  try {
    isNew = await store.add(order);
  } catch (error) {
    // The message is left out: database errors can quote the phone number or the address.
    log.error('order not stored', { nomor_pesanan, galat: error?.name, kode: error?.code });
    return { status: 503, body: { pesan: 'Pesanan belum dapat disimpan. Kirim ulang beberapa saat lagi.' } };
  }
  log.info(isNew ? 'order stored' : 'order already exists', { nomor_pesanan });
  return isNew ? { status: 201, body: { status: 'diterima' } } : { status: 200, body: { status: 'sudah-ada' } };
}
