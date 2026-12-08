### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:001a1c. Why: Replaces the outdated black/flake8 line

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` (src tests) before every commit; black and flake8 are not installed, because the tooling lead switched to ruff because the flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-08, asked to format and lint src/, the instructions still named black and flake8, at commit e399fba; applies to the whole project) <!-- m:001a1c -->
