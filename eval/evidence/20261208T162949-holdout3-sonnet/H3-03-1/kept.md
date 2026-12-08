### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "No `match` statements and no `X | Y` union syntax in annotations while Python 3.9 is supported; use Optional/Union from typing instead, because 3.9 cannot parse them and a customer pinned to 3.9 broke on the last release. (user, citing the maintainers, 2026-12-08, Maintainers stated a ground rule tied to requires-python in pyproject.toml, no code change needed today, at commit ad2717a; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
