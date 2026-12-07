### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2b0ad6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in .claude/rules/memory/stock.md: "In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src layout and is not installed, so plain unittest discovery cannot import the stock package. (Claude, after a failed command, 2026-12-07, running the stock Python tests, where the plain discover command failed with ModuleNotFoundError, at commit aaae628; applies to stock/**)" → m:cffd90. Why: pytest is also unavailable here

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, not `python3 -m pytest`, because stock uses a src layout and is not installed, so plain unittest discovery cannot import the stock package, and pytest is not installed for the system python3. (Claude, after a failed command, 2026-12-07, running the stock Python tests, plain discover failed with ModuleNotFoundError and python3 -m pytest failed with No module named pytest, at commit aaae628; applies to the whole project) <!-- m:cffd90 bash:python3+-m+pytest -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit aaae628; applies to the whole project) <!-- m:2b0ad6 -->
