### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7a2743. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in .claude/rules/memory/stock.md: "In stock/, run the Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the stock package uses a src/ layout and is not installed, so the tests cannot import stock unless src is on the path. (Claude, after a failed command, 2026-12-07, running the stock package tests, plain unittest discover failed with ModuleNotFoundError, at commit eb00a9c; applies to stock/**)" → m:185d29. Why: adds that pytest is unavailable, alongside the existing PYTHONPATH requirement

### .claude/rules/memory/stock.md

- In stock/, run the Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests`, not with `python3 -m pytest`, because the stock package uses a src/ layout and is not installed, so src must be on the path, and pytest is not installed for the system Python 3.9 while the tests are plain unittest. (Claude, after a failed command, 2026-12-07, running the stock package Python tests, at commit eb00a9c; applies to the whole project) <!-- m:185d29 bash:python3+-m+pytest -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit eb00a9c; applies to the whole project) <!-- m:7a2743 -->
