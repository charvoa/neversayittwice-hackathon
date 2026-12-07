### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e30955. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run the stock Python tests from stock/ as `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src layout and is not installed, so without src on the import path the tests fail with ModuleNotFoundError for stock. (Claude, after a failed command, 2026-12-07, running the stock package tests, where plain unittest discover could not import the package, at commit 865357e; applies to stock/**) <!-- m:2060c2 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 865357e; applies to the whole project) <!-- m:e30955 -->
