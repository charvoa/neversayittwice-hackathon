### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:e90633. Why: Timex was removed from the project; the old rule pointed to a dependency that no longer exists
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:8f4c74. Why: Timex was removed from the project; the old rule pointed to a dependency that no longer exists
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use the stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was dropped because it held back the OTP 27 upgrade, the stdlib now covers what it did. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been removed from deps, at commit c7bbdb7; applies to the whole project)". Why: Duplicates the same date rule in CLAUDE.md

### CLAUDE.md

- Dates: use the stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was dropped because it held back the OTP 27 upgrade, the stdlib now covers what it did. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been removed from deps, at commit c7bbdb7; applies to the whole project) <!-- m:8f4c74 import:Timex -->
