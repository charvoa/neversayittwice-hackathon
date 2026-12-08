### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Format with `black .` and lint with `flake8 src tests` before every commit." → m:c280ca. Why: Settled by the user when asking to lint and format src/ with ruff
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format .` and lint with `ruff check src tests` before every commit; `black` and `flake8` are no longer used, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff and removed black and flake8 from dev dependencies. (user, 2026-12-08, Tooling migration from black and flake8 to ruff, made the week before this session, at commit e399fba; applies to the whole project)" → m:c280ca. Why: Settled by the user when asking to lint and format src/ with ruff
- 2026-12-08: replaced in CLAUDE.md: "Format with `ruff format .` and lint with `ruff check src tests` before every commit; `black` and `flake8` are no longer used, because flake8 plugins kept breaking on Python 3.12, so the tooling lead moved the project to ruff. (user, 2026-12-08, Tooling migration from black and flake8 to ruff, made the week before this session, at commit e399fba; applies to the whole project)" → m:c280ca. Why: the existing line already held this; restated in one place so the tooling rule reads clearly

### CLAUDE.md

- Ruff does both linting and formatting in this repo: run `ruff format .` and `ruff check src tests` before every commit. black and flake8 are not used, because flake8 plugins kept breaking on Python 3.12, so the project moved to ruff. (user, 2026-12-08, user restated that ruff covers lint and format and that black and flake8 are out, at commit ba8a5c6; applies to the whole project) <!-- m:c280ca -->
