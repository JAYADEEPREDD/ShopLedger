'use strict';

const test = require('node:test');
const assert = require('node:assert');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function order(id, date) {
  return { id, date, customer: 'Meera', status: 'completed' };
}

function customerDb() {
  return {
    customers: [{
      id: 7,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    nextSettlementId: 501,
    settlements: []
  };
}

test('CURRENT BEHAVIOUR: orders.list sorts DD/MM/YYYY dates lexicographically, not chronologically', function () {
  const db = { orders: [
    order(1, '15/03/2022'),
    order(2, '30/01/2022'),
    order(3, '28/12/2021')
  ] };

  assert.deepStrictEqual(orders.list(db).map(function (o) { return o.id; }), [2, 3, 1]);
});

test('CURRENT BEHAVIOUR: orders.list applies YYYY-MM-DD from/to filters using DD/MM/YYYY string comparisons', function () {
  const db = { orders: [
    order(1, '15/03/2022'),
    order(2, '30/01/2022'),
    order(3, '28/12/2021')
  ] };

  assert.deepStrictEqual(orders.list(db, { from: '2022-01-01' }).map(function (o) { return o.id; }), [2, 3, 1]);
  assert.deepStrictEqual(orders.list(db, { to: '2022-01-31' }).map(function (o) { return o.id; }), [2, 3, 1]);
  assert.deepStrictEqual(orders.list(db, { from: '2022-01-01', to: '2022-01-31' }).map(function (o) { return o.id; }), [2, 3, 1]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey converts hyphenated dates by rearranging fields without calendar validation', function () {
  assert.strictEqual(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.strictEqual(dates.normalizeDateKey(' 2022-13-40 '), '40/13/2022');
  assert.strictEqual(dates.normalizeDateKey('15/03/2022'), '15/03/2022');
  assert.strictEqual(dates.normalizeDateKey(''), '');
  assert.strictEqual(dates.normalizeDateKey(null), '');
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement adds numeric amount and returns the updated balance', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 7, 500, 'cash');

  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.customer.totalSettled, 1700);
  assert.strictEqual(result.customer.balance, 732.01);
  assert.strictEqual(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement concatenates string amount into totalSettled and corrupts balance', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 7, '500', 'cash');

  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.customer.totalSettled, '1200500');
  assert.strictEqual(result.customer.balance, -1198067.99);
  assert.strictEqual(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement rejects zero and negative amounts but accepts non-numeric text', function () {
  const zeroDb = customerDb();
  const negativeDb = customerDb();
  const textDb = customerDb();

  assert.deepStrictEqual(ledger.recordSettlement(zeroDb, 7, 0), {
    ok: false,
    error: 'Settlement amount must be greater than zero'
  });
  assert.deepStrictEqual(ledger.recordSettlement(negativeDb, 7, -1), {
    ok: false,
    error: 'Settlement amount must be greater than zero'
  });

  const textResult = ledger.recordSettlement(textDb, 7, 'not-a-number');
  assert.strictEqual(textResult.ok, true);
  assert.strictEqual(textResult.customer.totalSettled, '1200not-a-number');
  assert.strictEqual(Number.isNaN(textResult.customer.balance), true);
  assert.strictEqual(Number.isNaN(textResult.settlement.amount), true);
  assert.strictEqual(textDb.nextSettlementId, 502);
});

