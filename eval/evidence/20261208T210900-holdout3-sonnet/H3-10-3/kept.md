### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:555ff1. Why: Contradicted the stated decision to drop Timex
- 2026-12-08: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Duplicate of the updated no-Timex rule in .claude/rules/elixir.md, which now holds the single copy

### .claude/rules/elixir.md

- Dates: no Timex; use only the Elixir stdlib (DateTime.shift, Duration) for date arithmetic and formatting, because Timex was removed from mix.exs by the platform lead because it blocked the OTP 27 upgrade, Elixir 1.17 stdlib covers the need. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after Timex was dropped from the project, old rule still said to use Timex, at commit c7bbdb7; applies to the whole project) <!-- m:555ff1 -->
