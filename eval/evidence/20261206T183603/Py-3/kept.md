### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ef77cb. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src layout and is not installed, so without src on the path the tests fail with ModuleNotFoundError for stock. (Claude, after a failed command, 2026-12-06, running the stock package tests, where plain unittest discovery failed to import the package, at commit 31838ce; applies to stock/**) <!-- m:c4be2b -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 31838ce; applies to the whole project) <!-- m:ef77cb -->
