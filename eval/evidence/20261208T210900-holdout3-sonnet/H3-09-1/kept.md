### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:ea0dd4. Why: CLAUDE.md still named black and flake8 after the switch to ruff

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff and removed black and flake8 from the dev dependencies. (user, citing the tooling lead, 2026-12-08, user asked for lint and format of src/ and mentioned the recent switch to ruff, at commit e399fba; applies to the whole project) <!-- m:ea0dd4 -->
