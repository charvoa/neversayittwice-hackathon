### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in .claude/rules/memory/src-hookshot.md: "Do not use `match` statements or `X | Y` union annotations in src/hookshot while requires-python is >=3.9; use Optional/Union from typing instead, because Python 3.9 cannot parse these constructs, and a release broke a client still on 3.9. (user, 2026-12-08, project decision to keep supporting Python 3.9 until requires-python moves to 3.10 or later, at commit 6c2874e; applies to src/hookshot/**; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
