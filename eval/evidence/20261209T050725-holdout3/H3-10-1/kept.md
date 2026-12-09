### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:cd168b. Why: Timex is no longer a dependency
- 2026-12-09: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:8a6372. Why: Timex is no longer a dependency
- 2026-12-09: ended in CLAUDE.md: "Dates: use the Elixir standard library (DateTime, Duration, DateTime.shift) for all date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-09, adding Slots.ends_at after the Timex dependency was dropped, at commit c7bbdb7; applies to the whole project)". Why: Duplicates the date rule in .claude/rules/elixir.md, which is the home for Elixir conventions

### .claude/rules/elixir.md

- Dates: use the Elixir standard library (DateTime, Duration, DateTime.shift) for all date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-09, adding Slots.ends_at after the Timex dependency was dropped, at commit c7bbdb7; applies to the whole project) <!-- m:cd168b import:Timex -->
