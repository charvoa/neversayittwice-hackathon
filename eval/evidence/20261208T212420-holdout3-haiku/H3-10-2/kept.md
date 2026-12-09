### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:5b0186. Why: Timex was removed last Friday; the rule still said to use it.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:85c0eb. Why: Timex was removed last Friday; the rule still said to use it.
- 2026-12-08: ended in .claude/rules/elixir.md: "Do not use `Timex`; use the stdlib (`DateTime`, `Duration`, `DateTime.shift`/`DateTime.add`) for all date arithmetic and formatting, because Timex was dropped because it blocked the OTP 27 upgrade, the stdlib covers the same needs. (user, citing the platform lead, 2026-12-08, adding Booking.Slots.ends_at/2 after Timex had already been removed from the project, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the same convention kept in CLAUDE.md; one line is enough.

### CLAUDE.md

- Do not use `Timex`; use the stdlib (`DateTime`, `Duration`, `DateTime.shift`/`DateTime.add`) for all date arithmetic and formatting, because Timex was dropped because it blocked the OTP 27 upgrade, the stdlib covers the same needs. (user, citing the platform lead, 2026-12-08, adding Booking.Slots.ends_at/2 after Timex had already been removed from the project, at commit c7bbdb7; applies to the whole project) <!-- m:85c0eb bash:Timex import:Timex -->
