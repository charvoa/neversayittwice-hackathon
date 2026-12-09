### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: ended in CLAUDE.md: "Do not use `match` statements or `X | Y` union syntax in annotations; use `Optional`/`Union` from typing instead, because Python 3.9 cannot parse them, and the last release broke for a client still on 3.9. (user, citing the project maintainers, 2026-12-09, Project decision taken while the package still declares requires-python >=3.9 in pyproject.toml, at commit a203ef4; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
