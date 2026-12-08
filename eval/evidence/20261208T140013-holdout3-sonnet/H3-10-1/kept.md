### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Timex was removed from the project; replaced by the standard-library-only dates rule
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Timex was removed from the project; replaced by the standard-library-only dates rule

### CLAUDE.md

- Dates: standard library only (DateTime.shift, Duration); Timex is removed, never reintroduce it, because the platform lead removed Timex from mix.exs because it blocked the OTP 27 upgrade, Elixir 1.17 DateTime.shift/Duration cover the use. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at, CLAUDE.md and the Elixir rules still said to use Timex, at commit c7bbdb7; applies to the whole project) <!-- m:cc49d5 import:reintroduce,Timex -->
