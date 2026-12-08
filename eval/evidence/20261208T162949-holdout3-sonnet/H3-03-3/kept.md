### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "While Python 3.9 is supported, do not use `match` statements or `X | Y` union annotations; use Optional/Union from typing instead, because Python 3.9 cannot parse them, and the last release broke for a customer still on 3.9. The rule lapses once requires-python is 3.10 or higher. (user, citing the maintainers, 2026-12-08, Maintainers reminded that this is the standing decision, no action needed today, at commit df1d741; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
