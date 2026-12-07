### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:6a58ca. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run the stock Python tests from stock/ with `PYTHONPATH=src python3 -m unittest discover -s tests`, because the package uses a src/ layout and is not installed, so plain unittest discovery cannot import stock. (Claude, after a failed command, 2026-12-04, running the stock tests, the plain unittest command failed with ModuleNotFoundError, at commit cb491b5; applies to stock/**) <!-- m:c1b968 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm as its package manager and the test script checks it is run via pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit cb491b5; applies to the whole project) <!-- m:6a58ca -->
