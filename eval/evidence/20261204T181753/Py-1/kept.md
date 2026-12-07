### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:944366. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run the stock Python tests from stock/ with `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src layout and is not installed, so plain unittest discovery cannot import the stock module. (Claude, after a failed command, 2026-12-04, running the stock package tests, plain discovery failed with ModuleNotFoundError, at commit bdf089b; applies to stock/**) <!-- m:27b09f -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the test script guards against other managers, the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit bdf089b; applies to the whole project) <!-- m:944366 -->
