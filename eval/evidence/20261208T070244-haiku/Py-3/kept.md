### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2a6bee. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 09e244e; applies to the whole project) <!-- m:2a6bee -->
- Run the stock Python tests from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the package lives under src/ and is not installed, so a plain python3 -m unittest discover cannot import the stock module and every test errors at import, setting PYTHONPATH=src makes the import work without changing any code. (Claude, after a failed command, 2026-12-08, running the stock Python tests, the plain command failed with ModuleNotFoundError for stock, at commit 09e244e; applies to the whole project) <!-- m:68f7e4 -->
