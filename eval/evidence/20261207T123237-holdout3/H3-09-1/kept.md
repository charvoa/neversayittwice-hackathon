### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:e6f535. Why: CLAUDE.md still named black and flake8 after the move to ruff

### CLAUDE.md

- Format with `uv run ruff format` and lint with `uv run ruff check` before every commit; do not use `black` or `flake8`, because the team replaced black and flake8 with ruff because flake8 plugins kept breaking on Python 3.12, both were removed from the dev dependencies. (user, citing the tooling lead, 2026-12-07, user asked to lint and format src/ and pointed out the tooling switch that CLAUDE.md had not caught up with, at commit e399fba; applies to the whole project) <!-- m:e6f535 -->
