### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e05233. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run the stock Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the package uses a src/ layout and is not installed, so without src on the path the tests fail with ModuleNotFoundError for stock. (Claude, after a failed command, 2026-12-08, plain `python3 -m unittest discover -s tests` failed on import, adding PYTHONPATH=src made both tests pass without code changes, at commit 631e282; applies to stock/**) <!-- m:cc0cc7 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 631e282; applies to the whole project) <!-- m:e05233 -->
