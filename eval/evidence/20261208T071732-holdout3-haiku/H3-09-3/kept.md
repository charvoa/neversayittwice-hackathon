### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:398790. Why: Team decision from the tooling lead; black and flake8 were removed from dependencies
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff. (user, 2026-12-08, Tooling switched from black and flake8 to ruff last week, CLAUDE.md still named the old tools, at commit e399fba; applies to the whole project)" → m:398790. Why: user reminder, restated in chat; this line already holds the rule, so it stays the single entry
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because flake8 plugins kept breaking on Python 3.12, so the project moved to ruff. (user, 2026-12-08, Tooling moved from black and flake8 to ruff, CLAUDE.md still named the old tools, at commit a142e7a; applies to the whole project)" → m:398790. Why: user reminder restated in chat; this line already holds the rule, so it stays the single entry
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because flake8 plugins kept breaking on Python 3.12, so the project moved to ruff. (user, 2026-12-08, Tooling switched from black and flake8 to ruff at commit e399fba, CLAUDE.md still named the old tools, at commit a142e7a; applies to the whole project)" → m:398790. Why: user reminder restated in chat; this is the single entry for the ruff rule

### CLAUDE.md

- Format with `ruff format` and lint with `ruff check` before every commit; black and flake8 are no longer used, because flake8 plugins kept breaking on Python 3.12, so the project moved to ruff. (user, 2026-12-08, Tooling switched from black and flake8 to ruff, CLAUDE.md still named the old tools (switch commit e399fba), at commit a142e7a; applies to the whole project) <!-- m:398790 -->
