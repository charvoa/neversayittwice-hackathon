### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:c88f93. Why: The project replaced black and flake8 with ruff; the old line was out of date.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check src tests` before every commit; never run `black` or `flake8`, which are no longer installed, because the flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff. (user, citing the tooling lead, 2026-12-07, asked to format and lint src/, CLAUDE.md still named black and flake8 after the switch to ruff, at commit e399fba; applies to the whole project) <!-- m:c88f93 -->
