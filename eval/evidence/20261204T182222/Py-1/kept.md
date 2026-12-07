### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:eeb68f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, because the stock package uses a src layout and is not installed, so plain unittest discovery cannot import it. (Claude, after a failed command, 2026-12-04, running the stock Python tests, plain discovery failed with ModuleNotFoundError for stock, at commit bf5038f; applies to stock/**) <!-- m:d86b2c -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit bf5038f; applies to the whole project) <!-- m:eeb68f -->
