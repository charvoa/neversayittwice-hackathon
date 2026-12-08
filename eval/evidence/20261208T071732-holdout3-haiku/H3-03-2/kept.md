### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Do not use match statements or X | None union syntax in hookshot; it still supports Python 3.9, because a recent release broke a customer on Python 3.9, the restriction lifts only when requires-python is raised to 3.10+. (user, 2026-12-08, Maintainers reminded that requires-python is >=3.9 and no code change task was active, at commit fa4cb9c; applies to the whole project; ends when pyproject.toml no longer contains 'requires-python = '>=3.9'')". Why: its end condition was met: pyproject.toml no longer contains "requires-python = ">=3.9""

### CLAUDE.md

- Use `python -m pytest` to run the tests, not `python3 -m pytest`, because the default python3 on this machine is 3.9 without pytest installed, so python3 -m pytest fails, python -m pytest in an environment with the project dependencies works. (Claude, after a failed command, 2026-12-08, Running the hookshot test suite after a dispatch() rewrite, python3 -m pytest failed with a missing module, at commit 8e242f4; applies to the whole project) <!-- m:9dd085 bash:python3+-m+pytest -->
