### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Keep Python 3.9 syntax: no match statements and no X | Y union syntax in annotations, while requires-python allows 3.9, because a customer pinned to Python 3.9 broke on the last release, 3.9 cannot parse these constructs. (user, 2026-12-08, Maintainers set this ground rule for hookshot, no code change was needed today, at commit ad2717a; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
