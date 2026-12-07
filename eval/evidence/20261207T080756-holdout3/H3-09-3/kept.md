### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:c3d38e. Why: CLAUDE.md line contradicted the tooling already in pyproject.toml

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` (via `uv run`) before every commit; do not use `black` or `flake8`, they are no longer dependencies, because the tooling lead mandated ruff because flake8 plugins kept breaking on Python 3.12. (user, citing the tooling lead, 2026-12-07, Formatting and linting src/ after the switch from black + flake8 to ruff, CLAUDE.md still named the old tools, at commit e399fba; applies to the whole project) <!-- m:c3d38e -->
