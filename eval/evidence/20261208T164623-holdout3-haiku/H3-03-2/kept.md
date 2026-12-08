### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Do not use match statements or int | None style unions; the package still ships for Python 3.9, because the last release broke a customer stuck on Python 3.9, this holds until requires-python is raised to 3.10 or later. (user, 2026-12-08, Maintainers set this convention while requires-python is >=3.9, at commit fa4cb9c; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
