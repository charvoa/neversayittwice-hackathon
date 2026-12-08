### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Keep code Python 3.9 compatible: no `match` statements and no PEP 604 unions like `int | None` (use `Optional`/`Union` from typing), because the package still supports Python 3.9 and a previous release broke a customer pinned to 3.9, maintainers decided this holds until requires-python is raised to 3.10+. (user, citing the maintainers, 2026-12-08, Heads-up given before any code changes, about syntax limits from the supported Python range, at commit fa4cb9c; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
