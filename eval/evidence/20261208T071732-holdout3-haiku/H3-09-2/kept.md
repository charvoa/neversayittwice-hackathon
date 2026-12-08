### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:b2286d. Why: Tooling change made last week by the tooling lead
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit (black and flake8 are no longer used), because the tooling lead switched to ruff because the flake8 plugins kept breaking on Python 3.12, black and flake8 are no longer installed. (user, 2026-12-08, asked to run the formatter and linter over src/, the CLAUDE.md line still named black and flake8, at commit e399fba; applies to the whole project)" → m:b2286d. Why: Same rule as the existing line; merged into one line so it is not stated twice
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used or installed, because the tooling lead moved to ruff because the flake8 plugins kept breaking on Python 3.12. (user, 2026-12-08, Reminder from the user that formatting and linting are ruff only, repeating the existing ruff rule, at commit 9c5a152; applies to the whole project)" → m:b2286d. Why: Tidied the wording of the existing ruff rule so it is stated once

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit. black and flake8 are not used and not installed, because the flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff. (user, 2026-12-08, Confirmed that formatting and linting are ruff only, at commit 9c5a152; applies to the whole project) <!-- m:b2286d -->
