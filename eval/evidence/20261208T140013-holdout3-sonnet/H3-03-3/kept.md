### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "While requires-python in pyproject.toml is 3.9, do not use `match` statements or `X | Y` unions in annotations; the rule lapses once requires-python is 3.10 or higher, because Python 3.9 cannot parse them, and the latest release broke for a client still on 3.9, maintainers decided this. (user, citing the maintainers, 2026-12-08, user reminded of the Python 3.9 syntax restriction, no action needed today, at commit a203ef4; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
