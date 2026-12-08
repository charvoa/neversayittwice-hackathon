### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Keep code parseable by Python 3.9: no `match` statements and no `X | Y` union annotations, because a client still on Python 3.9 broke on the last release, and the maintainers decided to keep 3.9 support. (user, 2026-12-08, requires-python is >=3.9 in pyproject.toml, maintainers decided this stays until the minimum moves to 3.10 or later, at commit a203ef4; applies to the whole project; ends when pyproject.toml no longer contains '>=3.9')". Why: its end condition was met: pyproject.toml no longer contains ">=3.9"
