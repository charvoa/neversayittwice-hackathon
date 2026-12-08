### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:374963. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run the stock/ Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src/ layout and is not installed, so without src on the path the test import of the stock module fails with ModuleNotFoundError. (Claude, after a failed command, 2026-12-08, running the stock unit tests, the plain unittest discover command failed on import, at commit f405212; applies to stock/**) <!-- m:0e1e58 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit f405212; applies to the whole project) <!-- m:374963 -->
