### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2f007a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run the stock Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the stock package uses a src layout and is not installed, so without src on PYTHONPATH the tests fail with ModuleNotFoundError: No module named stock. (Claude, after a failed command, 2026-12-08, running the stock package unit tests, the plain unittest discover command failed on import, at commit e6dc13a; applies to stock/**) <!-- m:9eb92d -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit e6dc13a; applies to the whole project) <!-- m:2f007a -->
