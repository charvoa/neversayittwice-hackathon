### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Do not use match statements or X | Y union annotations while the package supports Python 3.9, because Python 3.9 cannot parse these syntaxes, and a release broke a deployment still on 3.9. The maintainers set this, the rule lifts once requires-python is 3.10 or higher. (user, the maintainers decision, 2026-12-08, Writing Python code while requires-python is >=3.9 in pyproject.toml, at commit a203ef4; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""
