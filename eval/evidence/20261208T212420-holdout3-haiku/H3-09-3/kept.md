### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:94ef03. Why: Tooling lead decision, applied last week.
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because the tooling lead moved the project to ruff because the flake8 plugins kept breaking on Python 3.12, black and flake8 are no longer dependencies. (user, 2026-12-08, Switch from black and flake8 to ruff, CLAUDE.md still named the old tools, at commit e399fba; applies to the whole project)" → m:94ef03. Why: Tooling lead decision, applied last week.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because the flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff, black and flake8 are no longer dependencies. (user, 2026-12-08, Switched from black and flake8 to ruff, CLAUDE.md still named the old tools, at commit e399fba; applies to the whole project) <!-- m:94ef03 -->
