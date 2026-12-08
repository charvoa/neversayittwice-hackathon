### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:6001db. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in .claude/rules/memory/stock.md: "Run the stock Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src layout and is not installed, so without src on PYTHONPATH the tests fail with ModuleNotFoundError: No module named stock. (Claude, after a failed command, 2026-12-08, running the stock package tests, the plain unittest discover command failed on import, at commit adb8234; applies to stock/**)" → m:a0f779. Why: adds that pytest is unavailable here, so it is not tried first

### .claude/rules/memory/stock.md

- Run the stock/ Python tests from stock/ with `PYTHONPATH=src python3 -m unittest discover -s tests`, not `python3 -m pytest`, because stock uses a src layout and is not installed, so without src on PYTHONPATH the import fails, and the tests are plain unittest with no pytest dependency, so python3 -m pytest fails with No module named pytest. (Claude, after a failed command, 2026-12-08, running the Python tests in stock/, at commit adb8234; applies to the whole project) <!-- m:a0f779 bash:python3+-m+pytest -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit adb8234; applies to the whole project) <!-- m:6001db -->
