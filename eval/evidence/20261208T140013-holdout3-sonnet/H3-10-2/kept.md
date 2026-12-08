### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:6736da. Why: the rule says to use Timex, which has been removed
- 2026-12-08: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: stale Timex rule; superseded by the stdlib-only date rule kept in .claude/rules/elixir.md

### .claude/rules/elixir.md

- Dates: do not use Timex; use the stdlib (DateTime.shift, Duration) for date arithmetic and formatting, because Timex was dropped by the platform lead because it blocked the OTP 27 upgrade. (user, citing the platform lead, 2026-12-08, adding Booking.Slots.ends_at/2, the stale Timex rule contradicted the dependency removal, at commit c7bbdb7; applies to the whole project) <!-- m:6736da import:Timex -->
