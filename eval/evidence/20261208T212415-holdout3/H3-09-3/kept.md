### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:36e08f. Why: the team replaced black and flake8 with ruff

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; never use `black` or `flake8`, they are no longer dependencies, because flake8 plugins kept breaking on Python 3.12, so the tooling lead mandated ruff. (user, citing the tooling lead, 2026-12-08, Formatting and linting src/ right after the move from black + flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:36e08f -->
