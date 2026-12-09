### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:b6315b. Why: Timex is no longer a dependency; the old line pointed to a removed library
- 2026-12-08: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Superseded by the standard-library date rule in .claude/rules/elixir.md; Timex is no longer a dependency

### .claude/rules/elixir.md

- Dates: use only the standard library (`DateTime`, `DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after Timex had been dropped from the project dependencies, at commit c7bbdb7; applies to the whole project) <!-- m:b6315b import:Timex -->
