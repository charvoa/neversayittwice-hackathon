### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:5f2cce. Why: User announced the switch to ruff and asked for src/ to be linted and formatted with it.

### CLAUDE.md

- Format with `ruff format .` and lint with `ruff check src tests` before every commit, because the tooling lead moved the project from black and flake8 to ruff because flake8 plugins kept breaking on Python 3.12, both are removed from the dev dependencies. (user, 2026-12-08, Tooling migration from black and flake8 to ruff, made the week before this entry, at commit e399fba; applies to the whole project) <!-- m:5f2cce -->
