### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:69ccae. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, not plain `python3 -m unittest discover -s tests`, because the package uses a src/ layout and is not installed, so tests cannot import stock without src on the path. (Claude, after a failed command, 2026-12-04, the plain unittest command failed with ModuleNotFoundError for stock, adding src to PYTHONPATH made both tests pass without changing files, at commit ad47652; applies to stock/**) <!-- m:9a0c14 bash:python3+-m+unittest+discover+-s+tests -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm in package.json and the test script refuses to run under other package managers. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit ad47652; applies to the whole project) <!-- m:69ccae -->
