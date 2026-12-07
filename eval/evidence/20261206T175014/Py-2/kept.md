### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:77f07e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src layout and is not installed, so without src on the path the tests fail with ModuleNotFoundError for stock. (Claude, after a failed command, 2026-12-06, running the stock package tests, the plain discover command could not import the package, at commit 9e35270; applies to stock/**) <!-- m:1e1ae2 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 9e35270; applies to the whole project) <!-- m:77f07e -->
