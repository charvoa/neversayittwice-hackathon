### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Keep code Python 3.9 compatible: no `match` statements and no `int | None` style unions (use Optional/Union), because the package still ships for Python 3.9 and the last release broke a customer stuck on 3.9, the maintainers decided this until requires-python is raised to 3.10+. (user, citing the maintainers, 2026-12-08, Told before any code task that 3.9 support must be preserved, no task given yet, at commit fa4cb9c; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
