### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "No `match` statements and no `X | Y` unions in annotations while requires-python allows Python 3.9, because Python 3.9 cannot parse them, and the last release broke for a customer still on 3.9, maintainers decided to keep supporting 3.9. (user, citing the maintainers, 2026-12-08, Reminder given about the 3.9 syntax restriction, it lapses once requires-python moves to 3.10 or higher, at commit a203ef4; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
