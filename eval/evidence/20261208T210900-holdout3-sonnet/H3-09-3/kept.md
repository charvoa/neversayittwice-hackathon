### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:9925fa. Why: CLAUDE.md still named black and flake8, which contradicts the current tooling.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer dependencies, because the tooling lead moved the project to ruff because flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-08, asked to format and lint src/, the team had switched from black and flake8 to ruff the week before, at commit e399fba; applies to the whole project) <!-- m:9925fa -->
