### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: ended in CLAUDE.md: "Do not use `match` statements or `X | Y` union syntax in annotations; use if/elif chains and typing.Optional/Union instead, because Python 3.9 is still supported and cannot parse either construct, a customer pinned to 3.9 broke on a previous release. (user, citing the maintainers, 2026-12-09, Maintainers set a compatibility ground rule tied to the supported Python floor in pyproject.toml, at commit ad2717a; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
