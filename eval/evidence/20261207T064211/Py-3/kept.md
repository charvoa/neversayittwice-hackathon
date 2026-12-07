### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:299acb. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, not without `PYTHONPATH=src`, because stock uses a src layout and the package is not installed, so without src on the path the tests fail with ModuleNotFoundError: No module named stock. (Claude, after a failed command, 2026-12-07, running the stock package tests, the plain unittest discover command failed on import, at commit 0d2b233; applies to stock/**) <!-- m:1fe0e7 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 0d2b233; applies to the whole project) <!-- m:299acb -->
