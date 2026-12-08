### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:69495e. Why: The project replaced black and flake8 with ruff, so the old line was out of date.

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check src tests` before every commit; do not use `black` or `flake8`, because the tooling lead moved the project to ruff because flake8 plugins kept breaking on Python 3.12, black and flake8 are no longer installed. (user, citing the tooling lead, 2026-12-08, Running the formatter and linter over src/ after the switch from black and flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:69495e -->
