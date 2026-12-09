### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:77c0e7. Why: The project moved to ruff; the old line still named black and flake8.

### CLAUDE.md

- Format with `uv run ruff format` and lint with `uv run ruff check` before every commit; `black` and `flake8` are no longer used, because the tooling lead mandated ruff because flake8 plugins kept breaking on Python 3.12, black and flake8 were removed from the dependencies. (user, citing the tooling lead, 2026-12-09, Formatting and linting src/ after the switch from black + flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:77c0e7 -->
