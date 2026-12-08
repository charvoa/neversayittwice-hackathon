### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:f6c1c0. Why: Timex was removed from the project; the old rule pointed at a dependency that no longer exists.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:cc3cf9. Why: Timex was removed from the project; the old rule pointed at a dependency that no longer exists.
- 2026-12-08: ended in CLAUDE.md: "Dates: use the stdlib (`DateTime.shift`, `Duration`) for date arithmetic; never import `Timex`, because Timex was dropped because it blocked the OTP 27 upgrade, and the stdlib now covers what it did. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been removed from the deps, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the date rule in .claude/rules/elixir.md; one copy is enough.

### .claude/rules/elixir.md

- Dates: use the stdlib (`DateTime.shift`, `Duration`) for date arithmetic; never import `Timex`, because Timex was dropped because it blocked the OTP 27 upgrade, and the stdlib now covers what it did. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been removed from the deps, at commit c7bbdb7; applies to the whole project) <!-- m:f6c1c0 import:Timex -->
