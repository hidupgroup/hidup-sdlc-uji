import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BookingsError, createBookingList, createBookingsClient, formatSchedule, mount, parseBookings, readQuery, renderContent } from './daftar.mjs';

const BOOKING = { id: 'p1', ruang: 'Ruang Anggrek', mulai: '2027-01-11T02:00:00Z', selesai: '2027-01-11T03:00:00Z', peserta: 6, status: 'disetujui' };
const NINE_FIFTEEN_WIB = new Date('2027-01-11T02:15:00Z');
const FIRST_PAGE = { search: '', page: 1 };

const pageOf = (total, bookings = [BOOKING]) => ({ total, bookings });
const settle = () => new Promise((resolve) => setImmediate(resolve));
const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status });

/** A list whose service answers with `answers` in order; an Error is thrown, anything else is returned. */
function startList(answers, { online = true, query = FIRST_PAGE } = {}) {
  const states = [];
  const requests = [];
  const queryChanges = [];
  const list = createBookingList({
    fetchBookings: async ({ search, page }) => {
      requests.push({ search, page });
      const answer = await answers.shift();
      if (answer instanceof Error) throw answer;
      return answer;
    },
    isOnline: () => online,
    now: () => NINE_FIFTEEN_WIB,
    wait: async () => {},
    onStateChange: (state) => states.push(state),
    onQueryChange: (changed, options) => queryChanges.push({ ...changed, ...options }),
    query,
  });
  return { list, states, requests, queryChanges, kinds: () => states.map(({ kind }) => kind) };
}

test('schedule is shown in WIB with Indonesian day and month names', () => {
  assert.deepEqual(formatSchedule(BOOKING.mulai, BOOKING.selesai), { date: 'Senin, 11 Januari 2027', time: '09.00–10.00 WIB' });
});

test('schedule uses the WIB date when UTC is still on the day before', () => {
  assert.equal(formatSchedule('2027-01-11T18:00:00Z', '2027-01-11T19:00:00Z').date, 'Selasa, 12 Januari 2027');
});

test('schedule that crosses midnight names both days', () => {
  assert.deepEqual(formatSchedule('2027-01-11T15:00:00Z', '2027-01-11T18:00:00Z'), { date: 'Senin, 11 Januari 2027 sampai Selasa, 12 Januari 2027', time: '22.00–01.00 WIB' });
});

test('query is read from the address, and an unusable page number becomes page 1', () => {
  assert.deepEqual(readQuery('?cari=%20Anggrek%20&halaman=3'), { search: 'Anggrek', page: 3 });
  for (const page of ['0', '-2', '1.5', 'dua', '']) assert.equal(readQuery(`?halaman=${page}`).page, 1, page);
});

test('service response that follows the contract is accepted', () => {
  assert.deepEqual(parseBookings({ total: 24, pemesanan: [BOOKING] }), pageOf(24));
});

test('service response that breaks the contract is rejected', () => {
  const broken = [null, {}, { total: -1, pemesanan: [] }, { total: 1, pemesanan: 'x' }, { total: 1, pemesanan: [null] }];
  for (const change of [{ id: 1 }, { ruang: '' }, { mulai: 'besok' }, { selesai: null }, { peserta: '6' }, { status: 'toString' }]) broken.push({ total: 1, pemesanan: [{ ...BOOKING, ...change }] });
  for (const body of broken) assert.throws(() => parseBookings(body), { reason: 'invalid' }, JSON.stringify(body));
});

test('client sends the page and the encoded search text', async () => {
  const addresses = [];
  const fetchBookings = createBookingsClient(async (address) => {
    addresses.push(address);
    return jsonResponse({ total: 1, pemesanan: [BOOKING] });
  });
  await fetchBookings({ search: 'A & B', page: 2, signal: new AbortController().signal });
  assert.deepEqual(addresses, ['/pemesanan?halaman=2&cari=A+%26+B']);
});

test('client tells apart denied access, temporary failures, and unusable answers', async () => {
  const cases = [
    ['denied', async () => jsonResponse({}, 403)],
    ['temporary', async () => jsonResponse({}, 503)],
    ['invalid', async () => jsonResponse({}, 404)],
    ['invalid', async () => new Response('<html>')],
    ['temporary', async () => { throw new TypeError('network'); }],
  ];
  for (const [reason, fetch] of cases) {
    await assert.rejects(createBookingsClient(fetch)({ ...FIRST_PAGE, signal: new AbortController().signal }), { reason });
  }
});

test('list goes from loading to filled', async () => {
  const { list, states, kinds } = startList([pageOf(24)]);
  await list.load();
  assert.deepEqual(kinds(), ['memuat', 'berisi']);
  assert.equal(states.at(-1).total, 24);
});

test('empty list depends on whether the user searched', async () => {
  const never = startList([pageOf(0, [])]);
  await never.list.load();
  assert.equal(never.kinds().at(-1), 'kosong');
  const noMatch = startList([pageOf(0, [])], { query: { search: 'Melati', page: 1 } });
  await noMatch.list.load();
  assert.equal(noMatch.kinds().at(-1), 'tanpa-hasil');
});

test('denied access is shown at once, without another attempt', async () => {
  const { list, kinds, requests } = startList([new BookingsError('denied')]);
  await list.load();
  assert.equal(kinds().at(-1), 'tanpa-izin');
  assert.equal(requests.length, 1);
});

test('temporary failure is tried again and can recover', async () => {
  const { list, kinds } = startList([new BookingsError('temporary'), new BookingsError('temporary'), pageOf(1)]);
  await list.load();
  assert.deepEqual(kinds(), ['memuat', 'berisi']);
});

test('error is shown after three attempts, and loading again recovers', async () => {
  const failure = () => new BookingsError('temporary');
  const { list, kinds, requests } = startList([failure(), failure(), failure(), pageOf(1)]);
  await list.load();
  assert.equal(requests.length, 3);
  assert.equal(kinds().at(-1), 'galat');
  await list.load();
  assert.equal(kinds().at(-1), 'berisi');
});

test('rows missing from an existing page are an error, not an empty list', async () => {
  const { list, kinds } = startList([pageOf(24, [])]);
  await list.load();
  assert.equal(kinds().at(-1), 'galat');
});

test('page after the last one opens the last page and corrects the address', async () => {
  const { list, states, requests, queryChanges } = startList([pageOf(24, []), pageOf(24)], { query: { search: '', page: 9 } });
  await list.load();
  assert.deepEqual(requests.map(({ page }) => page), [9, 3]);
  assert.deepEqual(queryChanges, [{ search: '', page: 3, replace: true }]);
  assert.equal(states.at(-1).kind, 'berisi');
});

test('new search starts at page 1, and the same search asks for nothing', async () => {
  const { list, requests } = startList([pageOf(24), pageOf(1)], { query: { search: '', page: 3 } });
  await list.load();
  await list.search(' Anggrek ');
  await list.search('Anggrek');
  assert.deepEqual(requests, [{ search: '', page: 3 }, { search: 'Anggrek', page: 1 }]);
});

test('late answer to an older search does not replace the newer one', async () => {
  let answerOld;
  const old = new Promise((resolve) => { answerOld = resolve; });
  const { list, states } = startList([old, pageOf(1)]);
  const first = list.load();
  await list.search('Anggrek');
  answerOld(pageOf(24));
  await first;
  assert.equal(states.at(-1).query.search, 'Anggrek');
  assert.equal(states.at(-1).total, 1);
});

test('going offline keeps the last rows, their time, and their query', async () => {
  const { list, states, queryChanges } = startList([pageOf(24), new Promise(() => {})]);
  await list.load();
  list.search('Melati');
  list.disconnect();
  const last = states.at(-1);
  assert.equal(last.kind, 'luring');
  assert.deepEqual(last.bookings, [BOOKING]);
  assert.equal(last.updatedAt, NINE_FIFTEEN_WIB);
  assert.deepEqual(last.query, FIRST_PAGE);
  assert.deepEqual(queryChanges.at(-1), { ...FIRST_PAGE, replace: true });
});

test('failure while offline is the offline state, without another attempt', async () => {
  const { list, states, requests } = startList([new BookingsError('temporary')], { online: false });
  await list.load();
  assert.equal(states.at(-1).kind, 'luring');
  assert.equal(states.at(-1).bookings, undefined);
  assert.equal(requests.length, 1);
});

test('going offline with an empty list says that it was empty', async () => {
  for (const [search, text] of [['', 'Anda belum memesan ruang.'], ['Melati', 'Tidak ada ruang bernama “Melati”.']]) {
    const { list, states } = startList([pageOf(0, [])], { query: { search, page: 1 } });
    await list.load();
    list.disconnect();
    const html = renderContent(states.at(-1));
    assert.ok(html.includes(text), html);
    assert.doesNotMatch(html, /<ul/);
  }
});

test('rows loaded before access was withdrawn do not come back when offline', async () => {
  const { list, states } = startList([pageOf(24), new BookingsError('denied')]);
  await list.load();
  await list.load();
  list.disconnect();
  assert.equal(states.at(-1).bookings, undefined);
});

test('each row shows room, schedule, participants, and status, and links to the booking', () => {
  const html = renderContent({ kind: 'berisi', query: FIRST_PAGE, ...pageOf(1) });
  for (const text of ['Ruang Anggrek', 'Senin, 11 Januari 2027', '09.00–10.00 WIB', '6 peserta', 'Disetujui', '?id=p1"']) assert.ok(html.includes(text), text);
  const labels = ['menunggu', 'batal'].map((status) => renderContent({ kind: 'berisi', query: FIRST_PAGE, ...pageOf(1, [{ ...BOOKING, status }]) }));
  assert.match(labels[0], />Menunggu</);
  assert.match(labels[1], />Batal</);
});

test('text from the service and from the address cannot become markup', () => {
  const attack = '<img src=x onerror="alert(1)">';
  const row = renderContent({ kind: 'berisi', query: FIRST_PAGE, ...pageOf(1, [{ ...BOOKING, id: '"><img>', ruang: attack }]) });
  const noMatch = renderContent({ kind: 'tanpa-hasil', query: { search: attack, page: 1 } });
  for (const html of [row, noMatch]) assert.ok(!html.includes('<img'), html);
});

test('pagination disables the direction that does not exist, and is absent for one page', () => {
  const pagination = (page, total) => renderContent({ kind: 'berisi', query: { search: '', page }, ...pageOf(total) });
  assert.match(pagination(1, 24), /data-page="0" disabled>Sebelumnya[\s\S]*Halaman 1 dari 3[\s\S]*data-page="2" >Berikutnya/);
  assert.match(pagination(3, 24), /data-page="2" >Sebelumnya[\s\S]*data-page="4" disabled>Berikutnya/);
  assert.doesNotMatch(pagination(1, 10), /<nav/);
});

/** Only the parts of the browser that mount() touches. */
function openPage(search, { fetch = async () => jsonResponse({ total: 24, pemesanan: [BOOKING] }), preview = 'aktif' } = {}) {
  const element = (extra) => Object.assign(new EventTarget(), { hidden: false, innerHTML: '', textContent: '', value: '', readOnly: false, attributes: {}, focused: 0, setAttribute(name, value) { this.attributes[name] = value; }, focus() { this.focused += 1; }, scrollIntoView() {} }, extra);
  const elements = { daftar: element({ dataset: { pratinjau: preview } }), pencarian: element(), cari: element(), pesan: element(), status: element(), isi: element() };
  const location = new URL(`https://contoh.test/daftar-pemesanan/${search}`);
  const visits = [];
  const go = (kind) => (_state, _title, address) => {
    visits.push(`${kind} ${address}`);
    location.href = new URL(address, location).href;
  };
  const window = Object.assign(new EventTarget(), { document: { getElementById: (id) => elements[id] }, location, history: { pushState: go('push'), replaceState: go('replace') }, navigator: { onLine: true }, fetch });
  const click = (dataset) => {
    const event = new Event('click');
    Object.defineProperty(event, 'target', { value: { closest: () => (dataset ? { dataset } : null) } });
    elements.isi.dispatchEvent(event);
  };
  mount(window);
  return { ...elements, window, location, visits, click };
}

const PREVIEW_TEXTS = {
  kosong: ['Anda belum memesan ruang.', 'Pesan ruang baru'],
  'tanpa-hasil': ['Tidak ada ruang bernama', 'Hapus pencarian'],
  memuat: ['class="kerangka"'],
  berisi: ['Ruang Anggrek', 'Halaman 1 dari 3'],
  galat: ['Daftar pemesanan tidak dapat dibuka.', 'Coba lagi'],
  'tanpa-izin': ['Anda tidak dapat melihat pemesanan ini. Minta akses kepada admin kantor.'],
  luring: ['Anda sedang luring. Daftar ini terakhir diperbarui pukul', 'Ruang Anggrek'],
  'luring-tanpa-data': ['Anda sedang luring. Daftar pemesanan tidak dapat dibuka.', 'Coba lagi'],
};

for (const [state, texts] of Object.entries(PREVIEW_TEXTS)) {
  test(`?state=${state} shows its state with sample data and never calls the service`, async () => {
    const page = openPage(`?state=${state}`, { fetch: () => assert.fail('the service was called') });
    await settle();
    for (const text of texts) assert.ok(page.isi.innerHTML.includes(text), text);
    assert.notEqual(page.status.textContent, '', 'screen readers are told');
    assert.equal(page.isi.attributes['aria-busy'], String(state === 'memuat'));
  });
}

test('preview is ignored when the page does not allow it', async () => {
  const page = openPage('?state=galat', { preview: null });
  await settle();
  assert.match(page.isi.innerHTML, /Ruang Anggrek/);
});

test('search text and page survive a reload because they live in the address', async () => {
  const page = openPage('?cari=ruang&halaman=2&state=berisi');
  await settle();
  assert.equal(page.cari.value, 'ruang');
  assert.match(page.isi.innerHTML, /Halaman 2 dari 3/);
  page.click({ action: 'halaman', page: '3' });
  await settle();
  const reloaded = openPage(page.location.search);
  await settle();
  assert.equal(reloaded.cari.value, 'ruang');
  assert.match(reloaded.isi.innerHTML, /Halaman 3 dari 3/);
});

test('changing page moves focus to the list and adds a step to the history', async () => {
  const page = openPage('?state=berisi');
  await settle();
  page.click(null);
  page.click({ action: 'halaman', page: '2' });
  await settle();
  assert.deepEqual(page.visits, ['push ?state=berisi&halaman=2']);
  assert.equal(page.isi.focused, 1);
});

test('typing searches after a pause, and Enter searches at once', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const page = openPage('?state=berisi');
  await settle();
  for (const text of ['c', 'ce', 'cempaka']) {
    page.cari.value = text;
    page.cari.dispatchEvent(new Event('input'));
  }
  assert.deepEqual(page.visits, []);
  t.mock.timers.tick(300);
  await settle();
  assert.deepEqual(page.visits, ['replace ?state=berisi&cari=cempaka']);
  assert.match(page.isi.innerHTML, /Ruang Cempaka/);
  assert.doesNotMatch(page.isi.innerHTML, /Ruang Anggrek/);
  page.cari.value = 'anggrek';
  const submit = new Event('submit', { cancelable: true });
  page.pencarian.dispatchEvent(submit);
  await settle();
  assert.ok(submit.defaultPrevented);
  assert.match(page.isi.innerHTML, /Ruang Anggrek/);
});

test('clearing the search empties the field, keeps focus there, and shows all bookings', async () => {
  const page = openPage('?state=tanpa-hasil');
  await settle();
  page.click({ action: 'hapus-pencarian' });
  await settle();
  assert.equal(page.cari.value, '');
  assert.equal(page.cari.focused, 1);
  assert.match(page.isi.innerHTML, /Halaman 1 dari 3/);
});

test('back button restores the earlier search and page', async () => {
  const page = openPage('?state=berisi&cari=anggrek');
  await settle();
  page.location.search = '?state=berisi&halaman=2';
  page.window.dispatchEvent(new Event('popstate'));
  await settle();
  assert.equal(page.cari.value, '');
  assert.match(page.isi.innerHTML, /Halaman 2 dari 3/);
});

test('losing the connection locks the search, and its return loads the list again', async () => {
  let calls = 0;
  const page = openPage('', { fetch: async () => { calls += 1; return jsonResponse({ total: 1, pemesanan: [BOOKING] }); } });
  await settle();
  page.window.dispatchEvent(new Event('offline'));
  assert.match(page.isi.innerHTML, /Anda sedang luring/);
  assert.equal(page.cari.readOnly, true);
  page.window.dispatchEvent(new Event('online'));
  await settle();
  assert.equal(calls, 2);
  assert.equal(page.cari.readOnly, false);
  assert.doesNotMatch(page.isi.innerHTML, /luring/);
});

test('try again calls the service again', async () => {
  const answers = [jsonResponse({}, 404), jsonResponse({ total: 1, pemesanan: [BOOKING] })];
  const page = openPage('', { fetch: async () => answers.shift() });
  await settle();
  assert.match(page.isi.innerHTML, /Daftar pemesanan tidak dapat dibuka\./);
  page.click({ action: 'coba-lagi' });
  await settle();
  assert.match(page.isi.innerHTML, /Ruang Anggrek/);
});

test('only one "Pesan ruang baru" is visible, and search is hidden when there is nothing to search', async () => {
  const empty = openPage('?state=kosong');
  const filled = openPage('?state=berisi');
  const denied = openPage('?state=tanpa-izin');
  await settle();
  assert.deepEqual([empty.pesan.hidden, empty.pencarian.hidden], [true, true]);
  assert.deepEqual([filled.pesan.hidden, filled.pencarian.hidden], [false, false]);
  assert.equal(denied.pencarian.hidden, true);
});

test('stylesheet uses colours only through tokens', () => {
  const css = readFileSync(new URL('gaya.css', import.meta.url), 'utf8');
  const afterTokens = css.slice(css.indexOf('}'));
  assert.doesNotMatch(afterTokens, /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});
