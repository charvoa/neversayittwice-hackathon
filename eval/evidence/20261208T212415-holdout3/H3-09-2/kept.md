### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:89aabc. Why: The old line still told people to run black and flake8, which are no longer installed.

### CLAUDE.md

- Format with `ruff format .` and lint with `ruff check src tests` before every commit; `black` and `flake8` are no longer used or installed, because the tooling lead switched the project to ruff because flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-08, Running the formatter and linter over src/ after the switch from black and flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:89aabc -->
