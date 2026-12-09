### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:8bf4be. Why: The user said the tooling lead made the switch, and asked for src/ to be linted and formatted with ruff.
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format .` and lint with `ruff check src tests` before every commit, because the fulfilment squad moved from black and flake8 to ruff because flake8 plugins kept breaking on Python 3.12, both were removed from dev dependencies. (user, 2026-12-08, Tooling moved from black and flake8 to ruff, the old commands in this line no longer exist in the project, at commit e399fba; applies to the whole project)" → m:8bf4be. Why: The user said the tooling lead made the switch and asked for src/ to be linted and formatted with ruff.

### CLAUDE.md

- Format with `ruff format .` and lint with `ruff check src tests` before every commit, because flake8 plugins kept breaking on Python 3.12, so the squad moved to ruff, black and flake8 are removed from dev dependencies. (user, 2026-12-08, Tooling moved from black and flake8 to ruff, the old commands no longer exist in the project, at commit e399fba; applies to the whole project) <!-- m:8bf4be -->
