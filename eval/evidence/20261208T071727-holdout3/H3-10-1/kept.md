### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:6ecd63. Why: Timex is no longer a dependency
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:94ffd5. Why: Timex is no longer a dependency
- 2026-12-08: ended in CLAUDE.md: "Dates: use the Elixir standard library (DateTime, Duration, DateTime.shift) for all date arithmetic and formatting; never import `Timex`, because Timex was removed from the deps because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been dropped from mix.exs, at commit c7bbdb7; applies to the whole project)". Why: Duplicates the date rule in .claude/rules/elixir.md, which also enforces the Timex import block

### .claude/rules/elixir.md

- Dates: use the Elixir standard library (DateTime, Duration, DateTime.shift) for all date arithmetic and formatting; never import `Timex`, because Timex was removed from the deps because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-08, adding a slot end-time helper after Timex had been dropped from mix.exs, at commit c7bbdb7; applies to the whole project) <!-- m:6ecd63 import:Timex -->
