### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:2a41aa. Why: CLAUDE.md still named black and flake8, which are no longer installed

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit, because flake8 plugins kept breaking on Python 3.12, black and flake8 are gone from the dev dependencies. (user, citing the tooling lead, 2026-12-08, Tooling moved from black and flake8 to ruff, user asked to lint and format src/, at commit e399fba; applies to the whole project) <!-- m:2a41aa -->
