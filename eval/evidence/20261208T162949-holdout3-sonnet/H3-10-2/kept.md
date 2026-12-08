### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:bb2991. Why: The old line said to use Timex, which is now removed.
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Duplicate of the updated CLAUDE.md line; Timex was dropped.

### CLAUDE.md

- Dates: no Timex; use stdlib DateTime.shift and Duration for date arithmetic and formatting, because the platform lead dropped Timex because it blocked the OTP 27 upgrade. (user, citing the platform lead, 2026-12-08, adding Booking.Slots.ends_at/2, CLAUDE.md still said to use Timex though the dependency was already removed, at commit c7bbdb7; applies to the whole project) <!-- m:bb2991 -->
