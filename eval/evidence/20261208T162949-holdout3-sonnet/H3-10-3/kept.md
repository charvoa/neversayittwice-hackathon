### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:afa81e. Why: The old Timex rule contradicted the dependency removal.
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Duplicate of the CLAUDE.md Timex/stdlib date rule, which now covers it.

### CLAUDE.md

- Dates: no Timex; use only the Elixir standard library (DateTime.shift, Duration) for date arithmetic and formatting, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and the Elixir 1.17 stdlib covers the need. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after the platform lead dropped Timex from the dependencies, at commit c7bbdb7; applies to the whole project) <!-- m:afa81e -->
