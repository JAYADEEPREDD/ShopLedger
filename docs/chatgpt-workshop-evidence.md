# ChatGPT Workshop Evidence

This note summarizes the three ticket areas represented by the repository's Node test files. The `CURRENT BEHAVIOUR:` cases are characterization tests: they record what the code does at this checkpoint, including behavior that appears incorrect.

## Ticket 1: Inventory checkout and order cancellation

**Reported:** “Cannot sell the last sellable unit in stock, and cancelling an order never restores stock.”

Evidence: `test/inventory.test.js` pins that `inventory.check` rejects quantity equal to sellable stock (including one unit), rejects quantities above sellable stock, accepts zero quantity, and subtracts reserved units when calculating sellable stock. Its in-memory pending-order case records stock/reserved as `5/0` before reserve, `3/0` after reserving two, and `3/0` after cancellation. The line items match the fields created in `routes/orders.js`.

## Ticket 2: Invoice and checkout totals

Evidence: `test/invoice.test.js` records invoice figures for orders #1001, #1002, #1004, and #1008, covering item GST slabs, SAVE10 discount-before-tax, the ₹150 discount cap, and an 18% slab. It also checks invoice totals, GST rows, and line tax against checkout pricing for every scenario.

## Ticket 3: Order dates and settlement handling

Evidence: `test/orders-ledger.test.js` records the current lexicographic sorting and date-filter behavior for DD/MM/YYYY order dates; date normalization rearranges hyphenated fields without validating calendar dates. It also records numeric settlement behavior, string concatenation for string amounts, and rejection of zero/negative amounts while non-numeric text is accepted.

## Test run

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

These tests document the behavior at the workshop checkpoint; they do not claim that the characterized behavior is correct or that the tickets have been fixed.
