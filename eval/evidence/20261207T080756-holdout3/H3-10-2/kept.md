### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:aae3bc. Why: Timex was removed from the project; the old rule contradicted the code
- 2026-12-07: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:fc7db4. Why: Timex was removed from the project; the old rule contradicted the code
- 2026-12-07: ended in .claude/rules/elixir.md: "Dates: use the stdlib (DateTime.shift, Duration) for date arithmetic and formatting; do not add Timex back, because Timex was dropped because it blocked the OTP 27 upgrade, and the stdlib now covers what it did. (user, citing the platform lead, 2026-12-07, adding Booking.Slots.ends_at/2, the old line still said to use Timex after it had been removed from deps, at commit c7bbdb7; applies to the whole project)". Why: Same rule already in CLAUDE.md; one copy is enough

### CLAUDE.md

- Dates: use the stdlib (DateTime.shift, Duration) for date arithmetic and formatting; do not add Timex back, because Timex was dropped because it blocked the OTP 27 upgrade, and the stdlib now covers what it did. (user, citing the platform lead, 2026-12-07, adding Booking.Slots.ends_at/2, the old line still said to use Timex after it had been removed from deps, at commit c7bbdb7; applies to the whole project) <!-- m:aae3bc -->
