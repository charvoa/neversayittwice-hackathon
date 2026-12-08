### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:e38f7e. Why: the team replaced black and flake8 with ruff

### CLAUDE.md

- Format with `uv run ruff format .` and lint with `uv run ruff check src tests` before every commit; do not use `black` or `flake8`, because the tooling lead standardised on ruff because flake8 plugins kept breaking on Python 3.12, black and flake8 are no longer dependencies. (user, citing the tooling lead, 2026-12-08, asked to format and lint src/ after the switch to ruff, while this file still named black and flake8, at commit e399fba; applies to the whole project) <!-- m:e38f7e -->
