### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:948789. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run the Python tests from `stock/` with `PYTHONPATH=src python3 -m unittest discover -s tests -v`, because the package lives under src/ and is not installed, so a plain python3 -m unittest discover -s tests cannot import the stock module from the tests folder, putting src on PYTHONPATH fixes the import without changing code. (Claude, after a failed command, 2026-12-08, running the stock/ Python tests when the plain unittest command failed with ModuleNotFoundError, at commit f4d4f23; applies to stock/**) <!-- m:fa4cfa -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit f4d4f23; applies to the whole project) <!-- m:948789 -->
