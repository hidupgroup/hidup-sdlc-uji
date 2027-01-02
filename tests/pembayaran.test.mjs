// Payment rules of Tiket Pentas. "Rule n" is item n of .claude/bahan/tiket-pentas/aturan-bayar.md.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { applyPayment, isHeld, priceOrder } from '../.claude/bahan/tiket-pentas/hitung-bayar.mjs';

const PRICE = 50_000;
const TOTAL = 102_500;
const STATUSES = ['menunggu', 'belum-pasti', 'berhasil', 'gagal'];
const ALLOWED = [
  ['menunggu', 'belum-pasti'],
  ['menunggu', 'berhasil'],
  ['menunggu', 'gagal'],
  ['belum-pasti', 'berhasil'],
  ['belum-pasti', 'gagal'],
];

const orderWith = (status) => ({ id: 'PSN-0001', status, total: TOTAL });
const isAllowed = (from, to) => ALLOWED.some(([a, b]) => a === from && b === to);

describe('rule 1: tickets in one order', () => {
  for (const count of [1, 6]) {
    test(`accepts ${count} ticket(s)`, () => {
      assert.equal(priceOrder(Array(count).fill(PRICE)).tickets, count * PRICE);
    });
  }

  for (const count of [0, 7]) {
    test(`rejects ${count} tickets`, () => {
      assert.throws(() => priceOrder(Array(count).fill(PRICE)), RangeError);
    });
  }

  test('rejects an order without a list of prices', () => {
    assert.throws(() => priceOrder(undefined), RangeError);
  });

  test('accepts the lowest price, 1 rupiah', () => {
    assert.equal(priceOrder([1]).tickets, 1);
  });

  for (const price of [0, -1, 0.5, NaN, Infinity, '50000', null, undefined]) {
    test(`rejects the price ${typeof price === 'string' ? `"${price}"` : price}, also next to a valid one`, () => {
      assert.throws(() => priceOrder([PRICE, price]), RangeError);
    });
  }

  // Finding QA-BYR-01: an empty slot counts as a ticket but is never checked or charged.
  test('rejects a list with an empty slot instead of a price', () => {
    const prices = [PRICE, PRICE];
    delete prices[1];
    assert.throws(() => priceOrder(prices), RangeError);
  });
});

describe('rule 2: service fee', () => {
  const cases = [
    { name: 'minimum for a cheap order', prices: [50_000], fee: 2_500 },
    { name: 'just below the minimum', prices: [124_999], fee: 2_500 },
    { name: '2% is exactly the minimum', prices: [125_000], fee: 2_500 },
    { name: 'rounds 2,500.02 up', prices: [125_001], fee: 2_501 },
    { name: 'keeps a whole amount', prices: [125_050], fee: 2_501 },
    { name: 'just below the maximum', prices: [749_950], fee: 14_999 },
    { name: '2% is exactly the maximum', prices: [750_000], fee: 15_000 },
    { name: 'just above the maximum', prices: [750_001], fee: 15_000 },
    { name: 'maximum for an expensive order', prices: Array(6).fill(1_000_000), fee: 15_000 },
    { name: 'minimum applies once per order, not per ticket', prices: [100_000, 100_000], fee: 4_000 },
    { name: 'rounds once per order, not per ticket', prices: [125_010, 125_010], fee: 5_001 },
  ];

  for (const { name, prices, fee } of cases) {
    test(name, () => {
      const tickets = prices.reduce((sum, price) => sum + price, 0);
      assert.deepEqual(priceOrder(prices), { tickets, fee, total: tickets + fee });
    });
  }
});

describe('rule 3: seats are held for 10 minutes', () => {
  const heldAt = Date.parse('2027-01-02T19:00:00+07:00');
  const cases = [
    { at: '2027-01-02T19:00:00.000+07:00', held: true },
    { at: '2027-01-02T19:09:59.999+07:00', held: true },
    { at: '2027-01-02T19:10:00.000+07:00', held: true },
    { at: '2027-01-02T19:10:00.001+07:00', held: false },
    { at: '2027-01-03T19:00:00.000+07:00', held: false },
  ];

  for (const { at, held } of cases) {
    test(`held from 19:00, paid at ${at}: ${held ? 'accepted' : 'rejected'}`, () => {
      assert.equal(isHeld(heldAt, Date.parse(at)), held);
    });
  }
});

describe('rule 4: status changes', () => {
  for (const [from, to] of ALLOWED) {
    test(`${from} becomes ${to}`, () => {
      assert.deepEqual(applyPayment(orderWith(from), { status: to, amount: TOTAL }), orderWith(to));
    });
  }

  for (const from of STATUSES) {
    for (const to of STATUSES.filter((status) => status !== from && !isAllowed(from, status))) {
      test(`${from} does not become ${to}`, () => {
        assert.equal(applyPayment(orderWith(from), { status: to, amount: TOTAL }).status, from);
      });
    }
  }

  for (const status of ['lunas', 'toString', undefined]) {
    test(`rejects the unknown status ${status}`, () => {
      assert.throws(() => applyPayment(orderWith('menunggu'), { status, amount: TOTAL }), RangeError);
    });
  }
});

describe('rule 5: the same message twice', () => {
  for (const status of STATUSES) {
    test(`a second ${status} changes nothing`, () => {
      assert.deepEqual(applyPayment(orderWith(status), { status, amount: TOTAL }), orderWith(status));
    });
  }

  test('a payment reported twice gives the same order as one report', () => {
    const message = { status: 'berhasil', amount: TOTAL };
    const once = applyPayment(orderWith('menunggu'), message);
    assert.deepEqual(applyPayment(once, message), once);
  });
});

describe('rule 6: the paid amount equals the bill', () => {
  for (const from of ['menunggu', 'belum-pasti']) {
    for (const amount of [TOTAL - 1, TOTAL + 1, 0, String(TOTAL), undefined]) {
      test(`${from}, paid ${typeof amount} ${amount}: same status, marked for review`, () => {
        const expected = { ...orderWith(from), needsReview: true };
        assert.deepEqual(applyPayment(orderWith(from), { status: 'berhasil', amount }), expected);
      });
    }
  }

  test('the total of a priced order is the amount that is accepted', () => {
    const order = { status: 'menunggu', total: priceOrder([PRICE, PRICE]).total };
    assert.equal(applyPayment(order, { status: 'berhasil', amount: 102_500 }).status, 'berhasil');
  });
});
