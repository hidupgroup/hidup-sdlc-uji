// Payment rules of Tiket Pentas. Amounts are whole rupiah.

const MAX_TICKETS = 6;
const FEE_PERCENT = 2;
const MIN_FEE = 2500;
const MAX_FEE = 15000;
const HOLD_MS = 10 * 60 * 1000;

const NEXT = {
  menunggu: ['belum-pasti', 'berhasil', 'gagal'],
  'belum-pasti': ['berhasil', 'gagal'],
  berhasil: [],
  gagal: [],
};

/** The amount to pay for one order. */
export function priceOrder(ticketPrices) {
  if (!Array.isArray(ticketPrices) || ticketPrices.length < 1 || ticketPrices.length > MAX_TICKETS) {
    throw new RangeError('Satu pesanan berisi 1 sampai 6 tiket.');
  }
  if (!ticketPrices.every((price) => Number.isSafeInteger(price) && price > 0)) {
    throw new RangeError('Harga tiket harus bilangan bulat lebih dari 0.');
  }
  const tickets = ticketPrices.reduce((sum, price) => sum + price, 0);
  const fee = Math.min(MAX_FEE, Math.max(MIN_FEE, Math.ceil((tickets * FEE_PERCENT) / 100)));
  return { tickets, fee, total: tickets + fee };
}

/** Whether a seat chosen at `heldAt` may still be paid at `now`; both in milliseconds. */
export const isHeld = (heldAt, now) => now - heldAt <= HOLD_MS;

/** The order after a message of the payment provider. */
export function applyPayment(order, { status, amount }) {
  if (!Object.hasOwn(NEXT, status)) throw new RangeError('Status pembayaran tidak dikenal.');
  if (status === order.status) return order;
  if (!NEXT[order.status].includes(status)) return { ...order, needsReview: true };
  if (status === 'berhasil' && amount !== order.total) return { ...order, needsReview: true };
  return { ...order, status };
}
