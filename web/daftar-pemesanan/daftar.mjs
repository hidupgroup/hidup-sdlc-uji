const PAGE_SIZE = 10;
const MAX_SEARCH_LENGTH = 100;
const SEARCH_PAUSE_MS = 300;
const REQUEST_TIMEOUT_MS = 5000;
const RETRY_DELAYS_MS = [300, 1000];

// None of these three addresses is settled yet; they are placeholders until the routes and the service exist.
const SERVICE_ADDRESS = '/pemesanan';
const NEW_BOOKING_PAGE = '../pesan-ruang/';
const BOOKING_PAGE = '../detail-pemesanan/';

const STATUS_LABELS = { disetujui: 'Disetujui', menunggu: 'Menunggu', batal: 'Batal' };
const NEVER_BOOKED = 'Anda belum memesan ruang.';
const LOAD_FAILED = 'Daftar pemesanan tidak dapat dibuka.';
const ACCESS_DENIED = 'Anda tidak dapat melihat pemesanan ini. Minta akses kepada admin kantor.';
const OFFLINE = 'Anda sedang luring.';

const WIB = { timeZone: 'Asia/Jakarta' };
const dateFormat = new Intl.DateTimeFormat('id-ID', { ...WIB, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('id-ID', { ...WIB, hour: '2-digit', minute: '2-digit', hour12: false });
const numberFormat = new Intl.NumberFormat('id-ID');

/** `reason` is "denied", "temporary" (worth another attempt), or "invalid" (an answer this page cannot use). */
export class BookingsError extends Error {
  constructor(reason, options) {
    super(`bookings could not be loaded: ${reason}`, options);
    this.name = 'BookingsError';
    this.reason = reason;
  }
}

// --- Service ---

const isCount = (value) => Number.isInteger(value) && value >= 0;
const isText = (value) => typeof value === 'string' && value !== '';
const isTime = (value) => isText(value) && !Number.isNaN(Date.parse(value));
const isBooking = (booking) => isText(booking?.id) && isText(booking.ruang) && isTime(booking.mulai) && isTime(booking.selesai) && isCount(booking.peserta) && Object.hasOwn(STATUS_LABELS, booking.status);

export function parseBookings(body) {
  if (!isCount(body?.total) || !Array.isArray(body.pemesanan) || !body.pemesanan.every(isBooking)) throw new BookingsError('invalid');
  return { total: body.total, bookings: body.pemesanan };
}

export function createBookingsClient(fetch) {
  return async ({ search, page, signal }) => {
    let response;
    try {
      response = await fetch(`${SERVICE_ADDRESS}?${new URLSearchParams({ halaman: page, cari: search })}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]) });
    } catch (cause) {
      throw new BookingsError('temporary', { cause });
    }
    if (response.status === 403) throw new BookingsError('denied');
    if (!response.ok) throw new BookingsError(response.status >= 500 ? 'temporary' : 'invalid');
    try {
      return parseBookings(await response.json());
    } catch (cause) {
      throw new BookingsError(cause.name === 'TimeoutError' ? 'temporary' : 'invalid', { cause });
    }
  };
}

// --- List behaviour, without the DOM ---

const countPages = (total) => Math.max(1, Math.ceil(total / PAGE_SIZE));
const cleanSearch = (text) => text.trim().slice(0, MAX_SEARCH_LENGTH);

export function readQuery(addressSearch) {
  const params = new URLSearchParams(addressSearch);
  const page = Number(params.get('halaman'));
  return { search: cleanSearch(params.get('cari') ?? ''), page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}

export function createBookingList({ fetchBookings, isOnline, now, wait, onStateChange, onQueryChange, query: initialQuery }) {
  let query = initialQuery;
  let lastLoaded;
  let request;

  const show = (kind, content) => onStateChange({ kind, query, ...content });

  function changeQuery(changed, { replace }) {
    query = changed;
    onQueryChange(query, { replace });
  }

  async function fetchWithRetry(signal) {
    for (const delay of RETRY_DELAYS_MS) {
      try {
        return await fetchBookings({ ...query, signal });
      } catch (error) {
        if (signal.aborted || error.reason !== 'temporary' || !isOnline()) throw error;
        await wait(delay);
        signal.throwIfAborted();
      }
    }
    return fetchBookings({ ...query, signal });
  }

  function showLoaded({ total, bookings }) {
    if (total === 0) {
      show(query.search === '' ? 'kosong' : 'tanpa-hasil');
      return;
    }
    if (bookings.length === 0) throw new BookingsError('invalid');
    show('berisi', { total, bookings });
  }

  function disconnect() {
    request?.abort();
    // The rows on the page belong to the last loaded query, so the search field and the address go back to it too.
    if (lastLoaded) changeQuery(lastLoaded.query, { replace: true });
    show('luring', lastLoaded?.content);
  }

  async function load() {
    request?.abort();
    const current = new AbortController();
    request = current;
    show('memuat');
    try {
      const loaded = await fetchWithRetry(current.signal);
      if (current.signal.aborted) return;
      const lastPage = countPages(loaded.total);
      if (query.page > lastPage) {
        changeQuery({ ...query, page: lastPage }, { replace: true });
        await load();
        return;
      }
      showLoaded(loaded);
      lastLoaded = { query, content: { ...loaded, updatedAt: now() } };
    } catch (error) {
      if (current.signal.aborted) return;
      if (error.reason === 'denied') {
        // Rows from before access was withdrawn must not come back when the connection drops.
        lastLoaded = undefined;
        show('tanpa-izin');
      } else if (isOnline()) show('galat');
      else disconnect();
    }
  }

  return {
    load,
    disconnect,
    async search(text) {
      const search = cleanSearch(text);
      if (search === query.search) return;
      changeQuery({ search, page: 1 }, { replace: true });
      await load();
    },
    async goToPage(page) {
      changeQuery({ ...query, page }, { replace: false });
      await load();
    },
    async open(opened) {
      query = opened;
      await load();
    },
  };
}

// --- Markup ---

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ESCAPES[character]);

export function formatSchedule(start, end) {
  const [startsAt, endsAt] = [new Date(start), new Date(end)];
  const [firstDay, lastDay] = [dateFormat.format(startsAt), dateFormat.format(endsAt)];
  return {
    date: firstDay === lastDay ? firstDay : `${firstDay} sampai ${lastDay}`,
    time: `${timeFormat.format(startsAt)}–${timeFormat.format(endsAt)} WIB`,
  };
}

function renderRow({ id, ruang, mulai, selesai, peserta, status }, index) {
  const { date, time } = formatSchedule(mulai, selesai);
  // The same room is often booked more than once, so the schedule describes each link.
  return `<li class="baris">
    <a class="ruang" href="${BOOKING_PAGE}?id=${encodeURIComponent(id)}" aria-describedby="jadwal-${index}">${escapeHtml(ruang)}</a>
    <p class="jadwal" id="jadwal-${index}"><span>${date}</span> <span>${time}</span></p>
    <p class="peserta">${numberFormat.format(peserta)} peserta</p>
    <p class="status status-${status}">${STATUS_LABELS[status]}</p>
  </li>`;
}

const renderRows = (bookings) => `<ul class="daftar" role="list">${bookings.map(renderRow).join('')}</ul>`;

function renderPagination({ page }, total) {
  const pages = countPages(total);
  if (pages === 1) return '';
  const button = (label, target) => `<button class="tombol" type="button" data-action="halaman" data-page="${target}" ${target < 1 || target > pages ? 'disabled' : ''}>${label}</button>`;
  return `<nav class="paginasi" aria-label="Halaman daftar">
    ${button('Sebelumnya', page - 1)}
    <p>Halaman ${numberFormat.format(page)} dari ${numberFormat.format(pages)}</p>
    ${button('Berikutnya', page + 1)}
  </nav>`;
}

const renderMessage = (text, action = '') => `<div class="pesan"><p>${escapeHtml(text)}</p>${action}</div>`;
const actionButton = (action, label) => `<button class="tombol" type="button" data-action="${action}">${label}</button>`;

const SKELETON = `<ul class="daftar" aria-hidden="true">${'<li class="kerangka"><span></span><span></span><span></span></li>'.repeat(PAGE_SIZE)}</ul>`;

const emptyText = ({ search }) => (search === '' ? NEVER_BOOKED : `Tidak ada ruang bernama “${search}”.`);
const offlineText = ({ bookings, updatedAt }) => (bookings ? `${OFFLINE} Daftar ini terakhir diperbarui pukul ${timeFormat.format(updatedAt)} WIB.` : `${OFFLINE} ${LOAD_FAILED}`);

const CONTENT = {
  kosong: ({ query }) => renderMessage(emptyText(query), `<a class="tombol tombol-utama" href="${NEW_BOOKING_PAGE}">Pesan ruang baru</a>`),
  'tanpa-hasil': ({ query }) => renderMessage(emptyText(query), actionButton('hapus-pencarian', 'Hapus pencarian')),
  memuat: () => SKELETON,
  berisi: ({ query, bookings, total }) => renderRows(bookings) + renderPagination(query, total),
  galat: () => renderMessage(LOAD_FAILED, actionButton('coba-lagi', 'Coba lagi')),
  'tanpa-izin': () => renderMessage(ACCESS_DENIED),
  // Other pages cannot be fetched while offline, so the last rows come without pagination.
  luring: (state) => {
    if (!state.bookings) return renderMessage(offlineText(state), actionButton('coba-lagi', 'Coba lagi'));
    return renderMessage(offlineText(state)) + (state.bookings.length > 0 ? renderRows(state.bookings) : renderMessage(emptyText(state.query)));
  },
};

const ANNOUNCEMENTS = {
  kosong: ({ query }) => emptyText(query),
  'tanpa-hasil': ({ query }) => emptyText(query),
  memuat: () => 'Memuat daftar pemesanan.',
  berisi: ({ query, total }) => `${numberFormat.format(total)} pemesanan. Halaman ${numberFormat.format(query.page)} dari ${numberFormat.format(countPages(total))}.`,
  galat: () => LOAD_FAILED,
  'tanpa-izin': () => ACCESS_DENIED,
  luring: offlineText,
};

export const renderContent = (state) => CONTENT[state.kind](state);

// --- Preview: ?state=... with made-up bookings, only where index.html sets data-pratinjau="aktif" ---

const SAMPLE_ROOMS = ['Ruang Anggrek', 'Ruang Cempaka', 'Ruang Kenanga', 'Ruang Serbaguna Lantai 12 Sayap Timur', 'Ruang Teratai'];
const SAMPLE_PARTICIPANTS = [6, 12, 4, 120, 8, 20, 3];
const SAMPLE_TOTAL = 24;
const SAMPLE_MONDAY = Date.UTC(2027, 0, 11, 2);
const HOUR_MS = 3_600_000;
const DAYS_PER_WEEK = 7;
const WORKDAYS = 5;

const sampleBookings = () => Array.from({ length: SAMPLE_TOTAL }, (_, index) => {
  const day = Math.floor(index / WORKDAYS) * DAYS_PER_WEEK + (index % WORKDAYS);
  const start = SAMPLE_MONDAY + (day * 24 + (index % 3) * 2) * HOUR_MS;
  return {
    id: `p${index + 1}`,
    ruang: SAMPLE_ROOMS[(index * 2) % SAMPLE_ROOMS.length],
    mulai: new Date(start).toISOString(),
    selesai: new Date(start + HOUR_MS).toISOString(),
    peserta: SAMPLE_PARTICIPANTS[index % SAMPLE_PARTICIPANTS.length],
    status: Object.keys(STATUS_LABELS)[index % 4 % 3],
  };
});

async function fetchSample({ search, page }) {
  const matches = sampleBookings().filter(({ ruang }) => ruang.toLowerCase().includes(search.toLowerCase()));
  return { total: matches.length, bookings: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}

const failWith = (reason) => async () => {
  throw new BookingsError(reason);
};

const PREVIEWS = new Map([
  ['kosong', { fetchBookings: async () => ({ total: 0, bookings: [] }) }],
  ['tanpa-hasil', { fetchBookings: fetchSample, search: 'Melati' }],
  ['memuat', { fetchBookings: () => new Promise(() => {}) }],
  ['berisi', { fetchBookings: fetchSample }],
  ['galat', { fetchBookings: failWith('invalid') }],
  ['tanpa-izin', { fetchBookings: failWith('denied') }],
  ['luring', { fetchBookings: fetchSample, disconnects: true }],
  ['luring-tanpa-data', { fetchBookings: failWith('temporary'), isOnline: () => false }],
]);

// --- Page ---

function addressFor({ search, pathname }, query) {
  const params = new URLSearchParams(search);
  params.delete('cari');
  params.delete('halaman');
  if (query.search !== '') params.set('cari', query.search);
  if (query.page > 1) params.set('halaman', query.page);
  return params.size > 0 ? `?${params}` : pathname;
}

export function mount(window) {
  const { document, location, history, navigator } = window;
  const [shell, form, input, newBooking, status, content] = ['daftar', 'pencarian', 'cari', 'pesan', 'status', 'isi'].map((id) => document.getElementById(id));
  const preview = shell.dataset.pratinjau === 'aktif' ? PREVIEWS.get(new URLSearchParams(location.search).get('state')) : undefined;
  let searchPause;

  const query = readQuery(location.search);
  if (preview?.search && query.search === '') query.search = preview.search;
  input.value = query.search;
  newBooking.setAttribute('href', NEW_BOOKING_PAGE);

  const list = createBookingList({
    fetchBookings: preview?.fetchBookings ?? createBookingsClient((...request) => window.fetch(...request)),
    isOnline: preview?.isOnline ?? (() => navigator.onLine),
    now: () => new Date(),
    wait: (delay) => new Promise((resolve) => setTimeout(resolve, delay)),
    onStateChange: showState,
    onQueryChange: (changed, { replace }) => history[replace ? 'replaceState' : 'pushState'](null, '', addressFor(location, changed)),
    query,
  });

  function showState(state) {
    const offline = state.kind === 'luring';
    content.innerHTML = renderContent(state);
    content.setAttribute('aria-busy', String(state.kind === 'memuat'));
    status.textContent = ANNOUNCEMENTS[state.kind](state);
    form.hidden = ['kosong', 'tanpa-izin'].includes(state.kind) || (offline && !state.bookings);
    // The empty state carries the same button, and a screen has one main action.
    newBooking.hidden = state.kind === 'kosong';
    input.readOnly = offline;
    if (offline) {
      clearTimeout(searchPause);
      input.value = state.query.search;
    }
  }

  function searchNow() {
    clearTimeout(searchPause);
    list.search(input.value);
  }

  // The pressed button disappears with the old rows, so focus moves to what replaces them.
  function focusContent() {
    content.focus({ preventScroll: true });
    content.scrollIntoView({ block: 'start' });
  }

  const actions = {
    halaman: ({ page }) => {
      list.goToPage(Number(page));
      focusContent();
    },
    'coba-lagi': () => {
      list.load();
      focusContent();
    },
    'hapus-pencarian': () => {
      input.value = '';
      searchNow();
      input.focus();
    },
  };

  content.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-action]');
    if (button) actions[button.dataset.action](button.dataset);
  });
  input.addEventListener('input', () => {
    clearTimeout(searchPause);
    searchPause = setTimeout(searchNow, SEARCH_PAUSE_MS);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    searchNow();
  });
  window.addEventListener('popstate', () => {
    clearTimeout(searchPause);
    const opened = readQuery(location.search);
    input.value = opened.search;
    list.open(opened);
  });
  window.addEventListener('offline', list.disconnect);
  window.addEventListener('online', list.load);

  list.load().then(() => {
    if (preview?.disconnects) list.disconnect();
  });
}

if (globalThis.document) mount(globalThis);
