### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:70a406. Why: The old rule named black and flake8, which no longer exist in the environment.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because the tooling lead switched to ruff because the flake8 plugins kept breaking on Python 3.12, black and flake8 are no longer installed. (user, citing the tooling lead, 2026-12-08, user asked to run the formatter and linter over src/ and noted the switch to ruff, at commit e399fba; applies to the whole project) <!-- m:70a406 -->
