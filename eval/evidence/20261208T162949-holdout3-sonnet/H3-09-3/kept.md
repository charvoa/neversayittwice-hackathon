### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:fe87de. Why: CLAUDE.md still named black and flake8, which contradicts the new tooling.

### CLAUDE.md

- Format with `ruff format .` and lint with `ruff check src tests` before every commit; black and flake8 are no longer used, because the tooling lead mandated ruff because flake8 plugins kept breaking on Python 3.12, black and flake8 were removed from the dependencies. (user, citing the tooling lead, 2026-12-08, Team switched from black + flake8 to ruff, user asked to format and lint src/, at commit e399fba; applies to the whole project) <!-- m:fe87de -->
