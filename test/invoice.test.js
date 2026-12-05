const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 invoice uses item GST slabs with no coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
        { name: 'Ghee', price: 500, qty: 1, hsn: '0405', gstRate: 12 }
      ]
    },
    invoiceExpected: { subtotal: 700, discount: 0, tax: 70, cgst: 35, sgst: 35, total: 770 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1002 invoice applies SAVE10 before tax',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        { name: 'Rice', price: 400, qty: 1, hsn: '1006', gstRate: 5 },
        { name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
      ]
    },
    invoiceExpected: { subtotal: 600, discount: 60, tax: 39.6, cgst: 19.8, sgst: 19.8, total: 579.6 },
    pricingExpected: { subtotal: 600, discount: 60, tax: 39.6, total: 579.6 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1004 invoice honors SAVE10 cap on ₹2,240 subtotal',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        { name: 'Rice', price: 2000, qty: 1, hsn: '1006', gstRate: 5 },
        { name: 'Tea', price: 240, qty: 1, hsn: '0902', gstRate: 18 }
      ]
    },
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 133.61, cgst: 66.81, sgst: 66.8, total: 2223.61 },
    pricingExpected: { subtotal: 2240, discount: 150, tax: 133.61, total: 2223.61 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 invoice uses 18% slab with no coupon',
    order: {
      id: 1008,
      coupon: '',
      items: [
        { name: 'Coffee', price: 100, qty: 2, hsn: '0901', gstRate: 18 }
      ]
    },
    invoiceExpected: { subtotal: 200, discount: 0, tax: 36, cgst: 18, sgst: 18, total: 236 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const actual = invoice.computeInvoiceFigures(scenario.order);
    const checkout = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(
      Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(key => [key, actual[key]])),
      scenario.invoiceExpected
    );
    if (scenario.pricingExpected) {
      assert.deepEqual(
        Object.fromEntries(['subtotal', 'discount', 'tax', 'total'].map(key => [key, checkout[key]])),
        scenario.pricingExpected
      );
    }
    assert.equal(actual.rows.length, scenario.order.items.length);
  });
}

test('invoice matches checkout discount, tax, and line GST for every order', () => {
  for (const scenario of cases) {
    const actual = invoice.computeInvoiceFigures(scenario.order);
    const checkout = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    for (const key of ['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total']) {
      assert.equal(actual[key], checkout[key], `${scenario.order.id} ${key}`);
    }
    assert.deepEqual(actual.rows.map(row => ({
      hsn: row.hsn,
      gstPercent: row.gstPercent,
      lineTax: row.lineTax
    })), checkout.lines.map(line => ({
      hsn: line.hsn,
      gstPercent: line.gstPercent,
      lineTax: line.tax
    })));
  }
});
