### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: ended in CLAUDE.md: "Do not use `match` statements or `X | Y` union syntax in annotations; use Optional/Union from typing instead, because Python 3.9 cannot parse them and the last release broke for a customer still on 3.9, maintainers' decision. (user, citing the maintainers, 2026-12-07, Reminder given while requires-python in pyproject.toml is >=3.9, the rule lapses once it moves to 3.10 or later, at commit a203ef4; applies to the whole project; ends when pyproject.toml no longer contains '>=3.9')". Why: its end condition was met: pyproject.toml no longer contains ">=3.9"
