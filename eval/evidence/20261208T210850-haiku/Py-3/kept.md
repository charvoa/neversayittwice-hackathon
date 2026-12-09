### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:455fe0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In `stock/`, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests -v`, because the package lives in stock/src/stock, so plain python3 -m unittest discover cannot import it and fails with ModuleNotFoundError, putting src on the path fixes the import without changing code. (Claude, after a failed command, 2026-12-08, running the stock Python tests with the plain unittest command failed on import, at commit 42f2135; applies to stock/**) <!-- m:4f046f -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 42f2135; applies to the whole project) <!-- m:455fe0 -->
