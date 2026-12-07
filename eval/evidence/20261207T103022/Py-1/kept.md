### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:6a623e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in .claude/rules/memory/stock.md: "In stock/, run the Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock uses a src layout and is not installed, so without src on PYTHONPATH the tests cannot import the stock package. (Claude, after a failed command, 2026-12-07, running the stock Python tests, the plain unittest discover command failed with ModuleNotFoundError, at commit da051c0; applies to stock/**)" → m:f96053. Why: adds that pytest is unavailable here, so it is not tried again

### .claude/rules/memory/stock.md

- In stock/, run the Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests`, not `python3 -m pytest`, because stock uses a src layout and is not installed, so src must be on PYTHONPATH, and the tests are written with unittest while pytest is neither declared nor installed, so python3 -m pytest fails with No module named pytest. (Claude, after a failed command, 2026-12-07, running the stock Python tests, python3 -m pytest failed for lack of the module and unittest discover with src on PYTHONPATH passed, at commit da051c0; applies to the whole project) <!-- m:f96053 bash:python3+-m+pytest -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit da051c0; applies to the whole project) <!-- m:6a623e -->
