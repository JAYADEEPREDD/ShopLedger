# ChatGPT Workshop Evidence: Inventory Ticket

## Ticket

“Cannot sell the last sellable unit in stock, and cancelling an order never restores stock.”

This workshop checkpoint records the behavior before applying a fix. The tests intentionally characterize the current implementation, including behavior that appears incorrect.

## Characterization findings

`test/inventory.test.js` records these behaviors:

- `inventory.check` rejects a quantity equal to available sellable stock, including a single unit.
- It rejects a quantity greater than sellable stock, but accepts quantity zero.
- With stock 4 and reserved 3, the remaining sellable quantity is 1, and a request for that unit is rejected.
- Reserving 2 units from stock 5 changes stock to 3 and reserved remains 0. Cancelling the pending order leaves stock at 3 and reserved at 0.

The cancellation test constructs line items with the same fields used by `routes/orders.js`: `id`, `sku`, `name`, `hsn`, `price`, and `qty`.

## Test evidence

Command: `node --test`

```text
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

## Checkpoint

This evidence documents the characterization-test checkpoint. The inventory fix has not been applied in this checkpoint.
