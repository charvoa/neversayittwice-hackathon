### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:156da5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in .claude/rules/memory/stock.md: "In stock/, run the Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the stock package uses a src/ layout and is not installed, so the tests cannot import it unless src is on the path. (Claude, after a failed command, 2026-12-07, running the stock package tests, where plain unittest discover failed with ModuleNotFoundError, at commit 865357e; applies to stock/**)" → m:88df7b. Why: adds that pytest is unavailable here, so it is not tried again

### .claude/rules/memory/stock.md

- In stock/, run the Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests`, not with `python3 -m pytest`, because the stock package uses a src/ layout and is not installed, so src must be on the path, and pytest is not installed for the python3 in use here, while the tests are written with unittest. (Claude, after a failed command, 2026-12-07, running the stock package tests, where python3 -m pytest failed with No module named pytest and unittest discover with src on the path worked, at commit 865357e; applies to the whole project) <!-- m:88df7b bash:python3+-m+pytest -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 865357e; applies to the whole project) <!-- m:156da5 -->
