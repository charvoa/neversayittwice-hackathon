### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:fcda16. Why: The user said the tooling switched to ruff last week; the CLAUDE.md line still named black and flake8.
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit. black and flake8 are no longer used, because the tooling lead replaced black and flake8 with ruff because the flake8 plugins kept breaking on Python 3.12. (user, 2026-12-08, asked to run the formatter and linter over src/ after the switch to ruff, at commit e399fba; applies to the whole project)" → m:fcda16. Why: Same convention as the existing line; merged into one line so it is stated once

### CLAUDE.md

- Format with ruff format and lint with ruff check before every commit; ruff is the only formatter and linter, and black and flake8 are no longer used, because the tooling lead replaced black and flake8 with ruff because the flake8 plugins kept breaking on Python 3.12. (user, 2026-12-08, Reminded that formatting and linting are ruff only after the switch from black and flake8, at commit 960b6aa; applies to the whole project) <!-- m:fcda16 -->
