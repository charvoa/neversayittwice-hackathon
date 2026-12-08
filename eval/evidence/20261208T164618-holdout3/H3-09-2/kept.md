### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:81d0ce. Why: The old line still told people to run black and flake8, which were replaced by ruff.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; do not use `black` or `flake8`, which are no longer installed, because the tooling lead moved the project to ruff because flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-08, Running the formatter and linter over src after the switch from black and flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:81d0ce -->
