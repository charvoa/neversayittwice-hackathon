### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:6d1099. Why: the project replaced black and flake8 with ruff

### CLAUDE.md

- Format with `ruff format .` and lint with `ruff check src tests` before every commit; never use `black` or `flake8`, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff, black and flake8 are no longer in the dev dependencies. (user, citing the tooling lead, 2026-12-09, asked to lint and format src/ after the team switched from black + flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:6d1099 -->
