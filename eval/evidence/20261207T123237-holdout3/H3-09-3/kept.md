### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:f917c8. Why: CLAUDE.md still told people to run black and flake8 after the switch to ruff.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; do not use `black` or `flake8`, which are no longer dependencies, because the tooling lead mandated ruff because flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-07, the project moved from black + flake8 to ruff, the user asked to format and lint src/, at commit e399fba; applies to the whole project) <!-- m:f917c8 -->
