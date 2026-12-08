### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:5d5e74. Why: Timex was dropped; the old line still told people to use it
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:8c8211. Why: Timex was dropped; the old line still told people to use it
- 2026-12-08: ended in CLAUDE.md: "Dates: use the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from the project because it held back the OTP 27 upgrade, the stdlib now covers what it did. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been dropped from deps, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the date rule in .claude/rules/elixir.md, which is where Elixir conventions live

### .claude/rules/elixir.md

- Dates: use the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from the project because it held back the OTP 27 upgrade, the stdlib now covers what it did. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been dropped from deps, at commit c7bbdb7; applies to the whole project) <!-- m:5d5e74 import:Timex -->
