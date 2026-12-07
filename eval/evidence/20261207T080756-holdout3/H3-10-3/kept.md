### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:f95d31. Why: Timex is no longer a dependency
- 2026-12-07: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:87240c. Why: Timex is no longer a dependency
- 2026-12-07: ended in CLAUDE.md: "Dates: use only the Elixir stdlib (DateTime.shift, Duration) for all date arithmetic and formatting; Timex is no longer a dependency, because Timex blocked the OTP 27 upgrade and was removed from mix.exs by the platform lead. (user, citing the platform lead, 2026-12-07, adding Slots.ends_at after Timex was dropped from the dependencies, at commit c7bbdb7; applies to the whole project)". Why: duplicates the enforced date rule in .claude/rules/elixir.md

### .claude/rules/elixir.md

- Dates: use only the Elixir stdlib (`DateTime.shift`, `Duration`, `DateTime.add/diff`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs by the platform lead because it blocked the OTP 27 upgrade, and Elixir 1.17's DateTime.shift/Duration cover our needs. (user, citing the platform lead, 2026-12-07, adding Slots.ends_at after Timex was dropped from the dependencies, at commit c7bbdb7; applies to the whole project) <!-- m:f95d31 import:Timex -->
