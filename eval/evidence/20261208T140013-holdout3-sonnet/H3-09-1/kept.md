### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:9e94be. Why: CLAUDE.md still named black and flake8, which are no longer installed
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit, because flake8 plugins kept breaking on Python 3.12, so the tooling lead replaced black and flake8 with ruff and removed them from dev dependencies. (user, citing the tooling lead, 2026-12-08, user asked to lint and format src/ after the switch to ruff, at commit e399fba; applies to the whole project)" → m:9e94be. Why: the old line only implied that black and flake8 were gone; it now says so outright

### CLAUDE.md

- Ruff does both linting and formatting: format with `ruff format` and lint with `ruff check` before every commit; do not use black or flake8, because flake8 plugins kept breaking on Python 3.12, so the tooling lead replaced black and flake8 with ruff and removed them from dev dependencies. (user, citing the tooling lead, 2026-12-08, user asked to lint and format src/ after the switch to ruff, then restated that ruff covers both jobs, at commit 4d142ab; applies to the whole project) <!-- m:9e94be -->
