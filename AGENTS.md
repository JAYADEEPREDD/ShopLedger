# Repository Guidelines

## Project Structure & Module Organization

`server.js` configures the Express app and mounts the API routes. `routes/` contains product, order, customer, and report endpoints; `lib/` holds shared pricing, tax, inventory, order, ledger, report, date, coupon, invoice, and JSON-store logic. `public/` contains the browser UI (`index.html`, `js/`, and `css/`). `config.js` holds shop, tax, coupon, and inventory settings. `data/db.json` is the local application database. `docs/` contains project documentation. No first-party test directory or test files are present.

## Build, Test, and Development Commands

- `npm install` installs dependencies declared by `package.json` and `package-lock.json`.
- `npm start` runs `node server.js`; the default port is 3000 and can be set with `PORT`.
- `npm test` is currently a placeholder that exits with an error; there is no configured test suite or build step. Do not treat it as a passing validation command.

## Coding Style & Naming Conventions

Use CommonJS modules and the existing two-space indentation. Follow nearby patterns: lower-case file names, descriptive camelCase function and variable names, route handlers in `routes/`, and shared business logic in `lib/`. Keep calculations in the relevant library module instead of duplicating them in routes or UI code. Preserve existing response shapes and JSON field names when changing API or stored data.

## Testing Guidelines

There is no project test framework or coverage requirement. For changes, perform focused manual checks of the affected route or UI and state what was checked in the pull request. Avoid placing generated test data in `data/db.json`; use a disposable copy when testing persistence behavior.

## Commit & Pull Request Guidelines

Git history is unavailable in this checkout, so no repository-specific commit convention could be verified. Use a short imperative subject, such as `Fix checkout GST rounding`. Pull requests should explain the behavior change, list affected routes or modules, describe manual verification, and include screenshots for visible UI changes. Flag changes to saved JSON fields or checkout totals for review.

## Security & Configuration

Do not commit credentials or real customer data. Keep environment-specific settings out of source control where possible; `config.js` currently includes shop details and a static admin key. Treat `data/db.json` as operational data and avoid overwriting it during development.
