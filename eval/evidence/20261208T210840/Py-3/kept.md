### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5805ec. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in .claude/rules/memory/stock.md: "Run the stock Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the package uses a src layout and is not installed, so without src on the import path the tests fail with ModuleNotFoundError for stock. (Claude, after a failed command, 2026-12-08, running the stock package unit tests, where plain unittest discover could not import the package, at commit 8ad9ab6; applies to stock/**)" → m:cdf515. Why: adds that pytest is unavailable here, so it is not tried first again

### .claude/rules/memory/stock.md

- Run the stock Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, not `python3 -m pytest`, because the package uses a src layout and is not installed, so src must be on the import path, and pytest is not installed for the system Python 3.9 (the tests are plain unittest), so python3 -m pytest fails with No module named pytest. (Claude, after a failed command, 2026-12-08, running the stock package unit tests, where pytest was missing and unittest with src on the path worked, at commit 8ad9ab6; applies to the whole project) <!-- m:cdf515 bash:python3+-m+pytest -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 8ad9ab6; applies to the whole project) <!-- m:5805ec -->
