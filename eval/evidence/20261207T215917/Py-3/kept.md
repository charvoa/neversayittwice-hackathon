### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0168a4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in .claude/rules/memory/stock.md: "In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, because the package uses a src/ layout and is not installed, so without src on the path the tests cannot import the stock module. (Claude, after a failed command, 2026-12-07, running the stock package tests, where the plain unittest command failed with an import error, at commit 6be12a2; applies to stock/**)" → m:5d604a. Why: pytest also failed, so the rule now rules it out

### .claude/rules/memory/stock.md

- In stock/, run the Python tests with `PYTHONPATH=src python3 -m unittest discover -s tests`, not `python3 -m pytest`, because the package uses a src/ layout and is not installed, so src must be on the path for the tests to import stock, pytest is not installed for the system Python 3.9 and the tests are plain unittest. (Claude, after a failed command, 2026-12-07, running the stock package tests, where pytest was missing and the unittest command with src on the path worked, at commit 6be12a2; applies to the whole project) <!-- m:5d604a bash:python3+-m+pytest -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 6be12a2; applies to the whole project) <!-- m:0168a4 -->
