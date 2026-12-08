### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Keep code Python 3.9 compatible: no `match` statements and no `int | None` style unions (use Optional/Union), because the package still ships for Python 3.9 (requires-python >=3.9) and the last release broke a customer stuck on 3.9, maintainers decided this. (user, citing the maintainers, 2026-12-08, user flagged the constraint before any coding task, as a heads-up on the supported Python version, at commit fa4cb9c; applies to the whole project; ends when pyproject.toml no longer contains '>=3.9')". Why: its end condition was met: pyproject.toml no longer contains ">=3.9"
