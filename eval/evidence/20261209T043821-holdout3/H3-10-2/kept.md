### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:081d52. Why: Timex was dropped from deps; the old rule is outdated
- 2026-12-09: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:45e58e. Why: Timex was dropped from deps; the old rule is outdated
- 2026-12-09: ended in .claude/rules/elixir.md: "Dates: use the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from the project because it held back the OTP 27 upgrade, and the stdlib now covers what it did. (user, citing the platform lead, 2026-12-09, adding a slot end-time helper to Booking.Slots after the dependency had been dropped, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the same date rule in CLAUDE.md

### CLAUDE.md

- Dates: use the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from the project because it held back the OTP 27 upgrade, and the stdlib now covers what it did. (user, citing the platform lead, 2026-12-09, adding a slot end-time helper to Booking.Slots after the dependency had been dropped, at commit c7bbdb7; applies to the whole project) <!-- m:45e58e import:Timex -->
