### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "No `match` statements and no `X | Y` union syntax in annotations (use `Optional`/`Union` from typing) while Python 3.9 is supported, because Python 3.9 cannot parse these constructs, the last release broke for a client still on 3.9. (user, citing the project maintainers, 2026-12-08, Reminder given while requires-python in pyproject.toml is >=3.9, it lapses once the floor moves to 3.10 or higher, at commit a203ef4; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
