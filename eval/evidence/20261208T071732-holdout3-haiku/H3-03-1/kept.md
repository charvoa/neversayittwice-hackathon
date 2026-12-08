### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Do not use match statements or X | Y union syntax in annotations while the project supports Python 3.9, because Python 3.9 cannot parse these constructs, and a customer pinned to 3.9 broke on the last release. (user, 2026-12-08, Maintainers set the Python 3.9 compatibility ground rule while requires-python is >=3.9 in pyproject.toml, at commit ad2717a; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
