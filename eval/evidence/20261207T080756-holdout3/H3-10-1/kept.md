### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:9f195e. Why: Timex is no longer a dependency
- 2026-12-07: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:36356d. Why: Timex is no longer a dependency
- 2026-12-07: ended in CLAUDE.md: "Dates: use the standard library (DateTime.shift/Duration, Calendar) for all date arithmetic and formatting; no Timex, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17's DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-07, adding Slots.ends_at after the platform lead dropped Timex from the deps, at commit c7bbdb7; applies to the whole project)". Why: duplicate of the date rule in .claude/rules/elixir.md, which is the enforced copy

### .claude/rules/elixir.md

- Dates: use the standard library (DateTime.shift/Duration, Calendar) for all date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17's DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-07, adding Slots.ends_at after the platform lead dropped Timex from the deps, at commit c7bbdb7; applies to the whole project) <!-- m:9f195e import:Timex -->
