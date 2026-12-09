### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Do not use `match` statements or `int | None` style unions; use `Optional[int]` / `Union` instead, so code stays Python 3.9 compatible, because the package still ships for Python 3.9 (requires-python >=3.9) and the last release broke a customer stuck on 3.9, maintainers decided this. (user, citing the maintainers, 2026-12-08, Told before any code changes, no task yet, applies until requires-python is raised to 3.10+, at commit fa4cb9c; applies to the whole project; ends when pyproject.toml no longer contains '>=3.9')". Why: its end condition was met: pyproject.toml no longer contains ">=3.9"
