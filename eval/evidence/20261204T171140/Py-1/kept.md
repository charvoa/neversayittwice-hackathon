### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bcce76. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, not the bare `python3 -m unittest discover -s tests`, because the package uses a src/ layout and is not installed, so tests cannot import stock without src on the path. (Claude, after a failed command, 2026-12-04, running the stock package tests, where the plain unittest command failed with ModuleNotFoundError, at commit 700baf2; applies to stock/**) <!-- m:a578ce bash:python3+-m+unittest+discover+-s+tests -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the test script enforces it via scripts/require-pnpm.mjs. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 700baf2; applies to the whole project) <!-- m:bcce76 -->
