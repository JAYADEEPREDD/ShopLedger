var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: check rejects buying exactly the last sellable unit', function () {
  assert.deepEqual(inventory.check([{ id: 1, name: 'A', stock: 1 }], [{ id: 1, qty: 1 }]), {
    ok: false, msg: 'A is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check rejects qty above sellable and allows zero qty', function () {
  var products = [{ id: 1, name: 'A', stock: 1 }];
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: reserved stock is excluded from sellable quantity', function () {
  assert.deepEqual(inventory.check([{ id: 1, name: 'A', stock: 4, reserved: 3 }], [{ id: 1, qty: 1 }]), {
    ok: false, msg: 'A is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: cancelling a pending order leaves deducted stock unrestored', function () {
  var product = { id: 1, sku: 'A-1', name: 'A', hsn: '123', price: 10, stock: 5, reserved: 0 };
  var db = { products: [product], orders: [], nextOrderId: 1001 };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 2 }];
  var before = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var order = orders.add(db, { status: 'pending', items: items });
  orders.cancel(db, order.id, 'test');
  var afterCancel = { stock: product.stock, reserved: product.reserved };
  assert.deepEqual({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }, {
    before: { stock: 5, reserved: 0 }, afterReserve: { stock: 3, reserved: 0 }, afterCancel: { stock: 3, reserved: 0 }
  });
});
