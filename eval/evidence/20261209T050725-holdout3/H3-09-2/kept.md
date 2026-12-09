### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:0e3132. Why: The old line still told people to run black and flake8, which are gone.

### CLAUDE.md

- Format with `ruff format .` and lint with `ruff check src tests` before every commit; `black` and `flake8` are no longer installed, because the tooling lead switched to ruff since the flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-09, asked to format and lint src/ after the repo moved from black/flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:0e3132 -->
