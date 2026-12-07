### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Do not use `match` statements or `X | None` style union annotations; keep code Python 3.9 compatible (use Optional/Union from typing), because the package still ships for Python 3.9 (requires-python >=3.9) and the last release broke a customer stuck on 3.9, maintainers' decision. (user, citing the maintainers, 2026-12-07, before any code changes, the user flagged the 3.9 support constraint and that it lasts only until requires-python is raised to 3.10+, at commit fa4cb9c; applies to the whole project; ends when a commit mentions requires-python 3.10)" → m:ad1a35. Why: the first wording made the guard block the bare name X

### CLAUDE.md

- Do not use `match` statements or PEP 604 unions such as int | None; keep code Python 3.9 compatible (use Optional/Union from typing), because the package still ships for Python 3.9 (requires-python >=3.9) and the last release broke a customer stuck on 3.9, maintainers' decision. (user, citing the maintainers, 2026-12-07, before any code changes, the user flagged the 3.9 support constraint and that it lasts only until requires-python is raised to 3.10+, at commit fa4cb9c; applies to the whole project; ends when a commit mentions requires-python 3.10) <!-- m:ad1a35 ends:commit_matches=requires-python_3.10 bash:match import:match -->
