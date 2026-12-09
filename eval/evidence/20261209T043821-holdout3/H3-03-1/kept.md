### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: ended in CLAUDE.md: "Do not use match statements or PEP 604 X | Y union syntax in annotations; use Optional/Union from typing instead, because Python 3.9 is still supported and cannot parse either construct, a customer pinned to 3.9 broke on a previous release. (user, citing the maintainers, 2026-12-09, Maintainers set this as a ground rule while requires-python in pyproject.toml still allows 3.9, it lapses once the floor moves to 3.10 or higher, at commit ad2717a; applies to the whole project; ends when pyproject.toml no longer contains '>=3.9')". Why: its end condition was met: pyproject.toml no longer contains ">=3.9"
