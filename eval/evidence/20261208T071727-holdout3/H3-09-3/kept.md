### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:d5a10d. Why: the project moved to ruff; the old line still named black and flake8

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; do not use `black` or `flake8`, which are no longer dependencies, because flake8 plugins kept breaking on Python 3.12, so the tooling lead mandated ruff. (user, citing the tooling lead, 2026-12-08, Formatting and linting src/ after the switch from black + flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:d5a10d -->
