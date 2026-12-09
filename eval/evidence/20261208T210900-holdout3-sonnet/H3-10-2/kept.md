### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:159477. Why: Timex dependency was removed from the project
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:3a210e. Why: Timex dependency was removed from the project
- 2026-12-08: ended in CLAUDE.md: "Dates: no Timex; use stdlib DateTime.shift and Duration for date arithmetic, because Timex blocked the OTP 27 upgrade, so the platform lead dropped it, the stdlib covers the need. (user, citing the platform lead, 2026-12-08, adding Booking.Slots.ends_at/2 while CLAUDE.md still said to use Timex, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the same rule in .claude/rules/elixir.md, which stays.

### .claude/rules/elixir.md

- Dates: no Timex; use stdlib DateTime.shift and Duration for date arithmetic, because Timex blocked the OTP 27 upgrade, so the platform lead dropped it, the stdlib covers the need. (user, citing the platform lead, 2026-12-08, adding Booking.Slots.ends_at/2 while the Elixir rules still said to use Timex, at commit c7bbdb7; applies to the whole project) <!-- m:3a210e -->
