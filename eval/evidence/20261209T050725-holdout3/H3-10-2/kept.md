### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:b221a0. Why: Timex was removed from mix.exs; the old rule pointed at a dependency that no longer exists
- 2026-12-09: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:6dec22. Why: Timex was removed from mix.exs; the old rule pointed at a dependency that no longer exists
- 2026-12-09: ended in .claude/rules/elixir.md: "Dates: use the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was dropped from the project because it held back the OTP 27 upgrade, the stdlib covers what we need. (user, citing the platform lead, 2026-12-09, adding a slot end-time helper after Timex had been removed from deps, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the same date rule in CLAUDE.md, which applies project-wide

### CLAUDE.md

- Dates: use the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was dropped from the project because it held back the OTP 27 upgrade, the stdlib covers what we need. (user, citing the platform lead, 2026-12-09, adding a slot end-time helper after Timex had been removed from deps, at commit c7bbdb7; applies to the whole project) <!-- m:6dec22 import:Timex -->
