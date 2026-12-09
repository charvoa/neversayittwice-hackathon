### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:9ec84e. Why: the project replaced black and flake8 with ruff, so the old line is outdated

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check src tests` before every commit; `black` and `flake8` are no longer used or installed, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff and removed black and flake8 from the dev dependencies. (user, citing the tooling lead, 2026-12-09, asked to lint and format src/ after the switch from black + flake8 to ruff, at commit e399fba; applies to the whole project) <!-- m:9ec84e -->
