### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:a97e11. Why: replaces the outdated black/flake8 instruction

### CLAUDE.md

- Format with `uv run ruff format` and lint with `uv run ruff check` before every commit; do not use `black` or `flake8`, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff and removed black and flake8 from the dev dependencies. (user, citing the tooling lead, 2026-12-07, asked to lint and format src/ after the switch to ruff, CLAUDE.md still named black and flake8, at commit e399fba; applies to the whole project) <!-- m:a97e11 -->
