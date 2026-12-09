### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:84f778. Why: CLAUDE.md still named black and flake8 after the switch to ruff.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer installed, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the team to ruff. (user, citing the tooling lead, 2026-12-08, user asked to run the formatter and linter over src/ and said the project now uses ruff instead of black and flake8, at commit e399fba; applies to the whole project) <!-- m:84f778 -->
