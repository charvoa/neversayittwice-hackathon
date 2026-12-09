### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:eac22e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 1a03529; applies to the whole project) <!-- m:eac22e -->
- Run the stock Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests -v`, because the stock package lives under src/, so a plain python3 -m unittest discover -s tests cannot import it and fails with ModuleNotFoundError, putting src on PYTHONPATH fixes the import without changing code. (Claude, after a failed command, 2026-12-08, running the stock Python tests and the plain unittest command failed on import, at commit 1a03529; applies to the whole project) <!-- m:2f77d2 -->
