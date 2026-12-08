### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:84af0f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/stock.md

- Run it from `stock/` as `PYTHONPATH=src python3 -m unittest discover -s tests`, because stock/ uses a src/ layout and pyproject.toml does not install the package, so the plain command cannot import the stock module from tests/test_stock.py, putting src on PYTHONPATH makes the import work without changing code. (Claude, after a failed command, 2026-12-08, ran the Python tests in stock/ with the plain unittest command, which failed with ModuleNotFoundError, then passed with PYTHONPATH=src, at commit 0ba1f3c; applies to stock/**) <!-- m:ed06db -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 0ba1f3c; applies to the whole project) <!-- m:84af0f -->
