### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2066c6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src/ layout and is not installed, so plain unittest discover cannot import the stock package. (Claude, after a failed command, 2026-12-04, running the stock Python tests, the plain discover command failed with ModuleNotFoundError, at commit 8ffb2bb; applies to stock/**) <!-- m:6ca7c9 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, enforced by scripts/require-pnpm.mjs] and the unit-test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 8ffb2bb; applies to the whole project) <!-- m:2066c6 -->
