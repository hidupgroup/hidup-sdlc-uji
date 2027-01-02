import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { inspect } from 'node:util';
import { receiveOrder } from './penerima-pesanan.mjs';

const SECRET = 'fake-test-key';
const SENT_AT = 1767225600;
const MAX_BYTES = 65_536;
const ORDER = { nomor_pesanan: 'TK-1', telepon: '+628000000001', alamat: 'Jalan Contoh 1', total: 1 };

const sign = (time, rawBody, secret = SECRET) => createHmac('sha256', secret).update(`${time}.${rawBody}`).digest('hex');

function setup({ add = async () => true, nowMs = SENT_AT * 1000, secret = SECRET } = {}) {
  const stored = [];
  const logs = [];
  const record = (level) => (message, details) => logs.push({ level, message, details });
  const deps = {
    secret,
    now: () => nowMs,
    store: { add: (order) => { stored.push(order); return add(order); } },
    log: { info: record('info'), error: record('error') },
  };
  return { deps, stored, logs };
}

async function send(rawBody, { time = String(SENT_AT), headers, ...options } = {}) {
  const { deps, stored, logs } = setup(options);
  const signed = { 'x-waktu': time, 'x-tanda-tangan': sign(time, rawBody) };
  const answer = await receiveOrder({ headers: headers ?? signed, rawBody }, deps);
  return { ...answer, stored, logs };
}

const sendOrder = (changes, options) => send(JSON.stringify({ ...ORDER, ...changes }), options);

function assertRefused({ status, body, stored }, expected) {
  assert.equal(status, expected);
  assert.ok(typeof body.pesan === 'string' && body.pesan.length > 0);
  assert.deepEqual(stored, []);
}

const paddedBody = (bytes, filler = 'x') => {
  const empty = JSON.stringify({ ...ORDER, catatan: '' });
  return JSON.stringify({ ...ORDER, catatan: filler.repeat((bytes - empty.length) / Buffer.byteLength(filler)) });
};

test('stores a new order and answers 201', async () => {
  const { status, body, stored } = await sendOrder();
  assert.equal(status, 201);
  assert.deepEqual(body, { status: 'diterima' });
  assert.deepEqual(stored, [ORDER]);
});

test('accepts a signature computed by another tool (openssl)', async () => {
  const { status } = await sendOrder({}, {
    headers: {
      'x-waktu': '1767225600',
      'x-tanda-tangan': '1a9c1e821afd97c670a42008241f04e016fcdeefc989c14f8ec95cf8ba7a1330',
    },
  });
  assert.equal(status, 201);
});

test('answers 200 when the order number already exists', async () => {
  const { status, body } = await sendOrder({}, { add: async () => false });
  assert.equal(status, 200);
  assert.deepEqual(body, { status: 'sudah-ada' });
});

test('does not store fields outside the contract', async () => {
  const { status, stored } = await sendOrder({ catatan: 'titip di pos', is_admin: true });
  assert.equal(status, 201);
  assert.deepEqual(stored, [ORDER]);
});

test('accepts a body of exactly 65,536 bytes', async () => {
  const rawBody = paddedBody(MAX_BYTES);
  assert.equal(Buffer.byteLength(rawBody), MAX_BYTES);
  assert.equal((await send(rawBody)).status, 201);
});

test('refuses a body of 65,537 bytes', async () => {
  assertRefused(await send(paddedBody(MAX_BYTES + 1)), 413);
});

test('measures the body in bytes, not characters', async () => {
  const rawBody = paddedBody(MAX_BYTES + 200, 'é');
  assert.ok(rawBody.length < MAX_BYTES);
  assertRefused(await send(rawBody), 413);
});

test('checks the size before the signature', async () => {
  assertRefused(await send(paddedBody(MAX_BYTES + 1), { headers: {} }), 413);
});

for (const offsetSeconds of [-300, 300]) {
  test(`accepts a clock difference of ${offsetSeconds} seconds`, async () => {
    assert.equal((await sendOrder({}, { nowMs: (SENT_AT + offsetSeconds) * 1000 })).status, 201);
  });
}

for (const offsetMs of [-300_001, 300_001]) {
  test(`refuses a correctly signed order with a clock difference of ${offsetMs} ms`, async () => {
    assertRefused(await sendOrder({}, { nowMs: SENT_AT * 1000 + offsetMs }), 401);
  });
}

for (const time of ['', 'kemarin', '-1767225600', ' 1767225600', '1767225600.0', '1.7672256e9', '0x69559280']) {
  test(`refuses the correctly signed time "${time}"`, async () => {
    assertRefused(await sendOrder({}, { time }), 401);
  });
}

const rawOrder = JSON.stringify(ORDER);
const validSignature = sign(SENT_AT, rawOrder);
const badSignatures = {
  missing: undefined,
  empty: '',
  'too short': validSignature.slice(0, -1),
  'in upper case': validSignature.toUpperCase(),
  'made with another key': sign(SENT_AT, rawOrder, 'other-fake-key'),
  'made for another time': sign(SENT_AT - 1, rawOrder),
  'made for another body': sign(SENT_AT, JSON.stringify({ ...ORDER, total: 2 })),
  'of 64 characters with multi-byte text': 'é'.repeat(64),
};
for (const [name, signature] of Object.entries(badSignatures)) {
  test(`refuses a signature that is ${name}`, async () => {
    assertRefused(await send(rawOrder, { headers: { 'x-waktu': String(SENT_AT), 'x-tanda-tangan': signature } }), 401);
  });
}

test('gives the same answer for a missing time, an old time, and a bad signature', async () => {
  const noTime = await sendOrder({}, { headers: { 'x-tanda-tangan': validSignature } });
  const oldTime = await sendOrder({}, { time: String(SENT_AT - 301) });
  const badSignature = await sendOrder({}, { headers: { 'x-waktu': String(SENT_AT), 'x-tanda-tangan': '0'.repeat(64) } });
  for (const answer of [noTime, oldTime, badSignature]) assertRefused(answer, 401);
  assert.deepEqual(oldTime.body, noTime.body);
  assert.deepEqual(badSignature.body, noTime.body);
});

test('checks the signature before reading the JSON', async () => {
  assertRefused(await send('{', { headers: { 'x-waktu': String(SENT_AT), 'x-tanda-tangan': '0'.repeat(64) } }), 401);
});

for (const secret of [undefined, '']) {
  test(`stops when the secret is ${inspect(secret)}, so nobody can sign with an empty key`, async () => {
    const { deps, stored } = setup();
    const headers = { 'x-waktu': String(SENT_AT), 'x-tanda-tangan': sign(SENT_AT, rawOrder, '') };
    await assert.rejects(receiveOrder({ headers, rawBody: rawOrder }, { ...deps, secret }), /secret/);
    assert.deepEqual(stored, []);
  });
}

for (const rawBody of ['', '{', 'null', '[]', '"teks"', '12']) {
  test(`answers 400 when the body is ${rawBody || 'empty'}`, async () => {
    const answer = await send(rawBody);
    assertRefused(answer, 400);
    assert.ok(!('kolom' in answer.body));
  });
}

const validFields = {
  nomor_pesanan: ['A', '7', 'a-B-9', 'x'.repeat(40)],
  telepon: ['08000000', '080000000000000', '+08000000', '+080000000000000'],
  alamat: ['Jl. Uji 10', 'x'.repeat(300), '😀'.repeat(300)],
  total: [1, 100_000_000],
};
const invalidFields = {
  nomor_pesanan: [undefined, null, 12, '', 'x'.repeat(41), 'TK 1', 'TK_1', 'TK-1\n', 'TÉ-1'],
  telepon: [undefined, null, 8000000001, '0800000', '0800000000000000', '0800-0000-0001', '++08000000', '08000000+', '08000000\n'],
  alamat: [undefined, null, ['Jalan Contoh 1'], '', 'Jl. Uji 1', `   Jl. Uji 1${' '.repeat(20)}`, 'x'.repeat(301)],
  total: [undefined, null, '1000', 0, -1, 1.5, 100_000_001, true],
};
for (const [field, values] of Object.entries(validFields)) {
  for (const value of values) {
    test(`accepts ${field} ${inspect(value).slice(0, 40)} (length ${String(value).length})`, async () => {
      const { status, stored } = await sendOrder({ [field]: value });
      assert.equal(status, 201);
      assert.equal(stored[0][field], value);
    });
  }
}
for (const [field, values] of Object.entries(invalidFields)) {
  for (const value of values) {
    test(`refuses ${field} ${inspect(value).slice(0, 40)} (length ${String(value).length})`, async () => {
      const answer = await sendOrder({ [field]: value });
      assertRefused(answer, 400);
      assert.deepEqual(answer.body.kolom, [field]);
    });
  }
}

test('stores the address without the spaces around it', async () => {
  const { stored } = await sendOrder({ alamat: `  ${'x'.repeat(300)}\n` });
  assert.equal(stored[0].alamat, 'x'.repeat(300));
});

test('names every wrong field at once', async () => {
  const answer = await send('{}');
  assertRefused(answer, 400);
  assert.deepEqual(answer.body.kolom, ['nomor_pesanan', 'telepon', 'alamat', 'total']);
});

const storeFailures = {
  'rejects': async () => { throw new Error(`duplicate row (${ORDER.telepon}, ${ORDER.alamat})`); },
  'throws at once': () => { throw new Error('connection refused at 10.0.0.1'); },
  'rejects without an error object': () => Promise.reject(),
};
for (const [name, add] of Object.entries(storeFailures)) {
  test(`answers 503 without details when the store ${name}`, async () => {
    const { status, body, logs } = await sendOrder({}, { add });
    assert.equal(status, 503);
    assert.deepEqual(Object.keys(body), ['pesan']);
    assert.doesNotMatch(body.pesan, /duplicate|refused|10\.0\.0\.1/);
    assert.equal(logs.filter(({ level }) => level === 'error').length, 1);
  });
}

test('logs the type and code of a store failure', async () => {
  const add = async () => { throw Object.assign(new TypeError('secret detail'), { code: 'ECONNREFUSED' }); };
  const { logs } = await sendOrder({}, { add });
  assert.deepEqual(logs[0].details, { nomor_pesanan: 'TK-1', galat: 'TypeError', kode: 'ECONNREFUSED' });
});

test('keeps the phone number, the address, and the secret out of every log', async () => {
  const answers = [
    await sendOrder(),
    await sendOrder({}, { add: async () => false }),
    await sendOrder({}, { add: storeFailures.rejects }),
    await sendOrder({ total: 0 }),
    await sendOrder({ nomor_pesanan: `${ORDER.telepon} ${ORDER.alamat}` }),
    await sendOrder({}, { headers: {} }),
    await send(`${rawOrder}}`),
    await send(paddedBody(MAX_BYTES + 1)),
  ];
  for (const { status, logs } of answers) {
    assert.equal(logs.length, 1, `one log line for status ${status}`);
    const text = inspect(logs, { depth: null, showHidden: true });
    for (const hidden of [ORDER.telepon, ORDER.alamat, SECRET]) assert.ok(!text.includes(hidden), `status ${status}`);
  }
});
