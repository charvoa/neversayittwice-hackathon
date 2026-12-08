### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Timex was removed from the project; the standard-library rule replaces this line
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Timex was removed from the project; the standard-library rule replaces this line

### CLAUDE.md

- Standard library only for dates: no Timex; use DateTime.shift and Duration (Elixir 1.17), because Platform lead removed Timex from mix.exs because it blocked the OTP 27 upgrade. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at, CLAUDE.md and the Elixir rules file still said to use Timex, at commit c7bbdb7; applies to the whole project) <!-- m:1422dc import:Timex -->
