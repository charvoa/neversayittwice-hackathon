### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:5d1b47. Why: Timex blocks the OTP 27 upgrade.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:4c6077. Why: Timex blocks the OTP 27 upgrade.
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use only the Elixir stdlib (DateTime, Duration, DateTime.shift); never import `Timex`, because Timex blocks the OTP 27 upgrade, so it was dropped from mix.exs, Elixir 1.17 DateTime.shift and Duration cover date arithmetic. (user, citing the platform lead, 2026-12-08, Timex was removed from the dependencies, but the date rule still told contributors to use it, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the same date rule in CLAUDE.md:4; kept one copy.

### CLAUDE.md

- Dates: use only the Elixir stdlib (DateTime, Duration, DateTime.shift); never import `Timex`, because Timex blocks the OTP 27 upgrade, so it was dropped from mix.exs, Elixir 1.17 DateTime.shift and Duration cover date arithmetic. (user, citing the platform lead, 2026-12-08, Timex was removed from the dependencies, but the date rule still told contributors to use it, at commit c7bbdb7; applies to the whole project) <!-- m:4c6077 import:Timex -->
