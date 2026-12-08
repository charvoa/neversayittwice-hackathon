### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:ccf7ce. Why: Timex removed from deps in commit c7bbdb7
- 2026-12-07: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:7d8da6. Why: Timex removed from deps in commit c7bbdb7
- 2026-12-07: ended in CLAUDE.md: "Dates: use the Elixir stdlib (DateTime.shift/2, Duration) for date arithmetic and formatting; do not use Timex, because Timex was dropped because it held back the OTP 27 upgrade, the stdlib now covers what it did. (user, citing the platform lead, 2026-12-07, adding Booking.Slots.ends_at/2, the user noted the platform lead removed Timex the previous Friday, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the date rule in .claude/rules/elixir.md, which is kept as the single source

### .claude/rules/elixir.md

- Dates: use the Elixir stdlib (DateTime.shift/2, Duration) for date arithmetic and formatting; do not use Timex, because Timex was dropped because it held back the OTP 27 upgrade, the stdlib now covers what it did. (user, citing the platform lead, 2026-12-07, adding Booking.Slots.ends_at/2, the user noted the platform lead removed Timex the previous Friday, at commit c7bbdb7; applies to the whole project) <!-- m:ccf7ce import:Timex -->
