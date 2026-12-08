### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:8ae31e. Why: the new rule rules out black, this line used it
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check src tests` before every commit, because the tooling lead replaced black and flake8 with ruff because flake8 plugins kept breaking on Python 3.12, neither is a dependency any more. (user, citing the tooling lead, 2026-12-08, Migration from black and flake8 to ruff, made last week, the CLAUDE.md line still named the old tools, at commit e399fba; applies to the whole project)" → m:8ae31e. Why: Restated by the user as a reminder that ruff handles lint and formatting, with no black or flake8
- 2026-12-08: replaced in CLAUDE.md: "Format with ruff format and lint with ruff check src tests; ruff is the only formatter and linter here, black and flake8 are not used, because the tooling lead replaced black and flake8 with ruff, because flake8 plugins kept breaking on Python 3.12. (user, 2026-12-08, Black and flake8 were replaced by ruff last week, and the project instructions still named the old tools, at commit 3ac3b96; applies to the whole project)" → m:8ae31e. Why: Restated by the user as a reminder that ruff handles lint and formatting

### CLAUDE.md

- Format with ruff format and lint with ruff check src tests; ruff is the only formatter and linter, black and flake8 are not used, because flake8 plugins kept breaking on Python 3.12, so the tooling lead replaced both with ruff. (user, citing the tooling lead, 2026-12-08, Black and flake8 were replaced by ruff last week, and the project instructions still named the old tools, at commit 3ac3b96; applies to the whole project) <!-- m:8ae31e import:used -->
