### CLAUDE.md

- Do not use `match` statements or `int | None` style unions; the package still ships for Python 3.9, because a release broke a customer stuck on Python 3.9, and the maintainers decide when to raise requires-python. (user, 2026-12-08, user flagged before any code change that no task was pending, the codebase must stay 3.9-compatible until requires-python is raised to 3.10+, at commit fa4cb9c; applies to the whole project; ends when pyproject.toml no longer contains "requires-python") <!-- m:c74c06 ends:file_lacks=pyproject.toml:requires-python bash:match,int import:match -->
