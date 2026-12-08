### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:25ddf4. Why: Switched to ruff last week; the old CLAUDE.md line was stale.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; do not use `black` or `flake8`, which are no longer installed, because the flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff. (user, 2026-12-08, asked to run the formatter and linter over src/, the user pointed out the project had switched from black and flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:25ddf4 -->
