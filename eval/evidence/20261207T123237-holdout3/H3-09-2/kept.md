### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:9586bd. Why: CLAUDE.md still named black and flake8 after the switch to ruff.

### CLAUDE.md

- Format with `ruff format .` and lint with `ruff check src tests` before every commit; never use `black` or `flake8` (no longer installed), because the tooling lead switched the project to ruff because flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-07, Running the formatter and linter over src/ after the black/flake8 to ruff migration commit, at commit e399fba; applies to the whole project) <!-- m:9586bd -->
