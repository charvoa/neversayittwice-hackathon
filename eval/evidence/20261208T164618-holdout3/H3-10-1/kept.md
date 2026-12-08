### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:e098e2. Why: Timex dependency removed; standard library replaces it
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:221925. Why: Timex dependency removed; standard library replaces it
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use the Elixir standard library (DateTime, Duration, DateTime.shift) for all date arithmetic and formatting; never use `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-08, Timex had just been dropped from the deps while adding a slot end-time helper, at commit c7bbdb7; applies to the whole project)". Why: duplicate of the date rule kept in CLAUDE.md

### CLAUDE.md

- Dates: use the Elixir standard library (DateTime, Duration, DateTime.shift) for all date arithmetic and formatting; never use `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-08, Timex had just been dropped from the deps while adding a slot end-time helper, at commit c7bbdb7; applies to the whole project) <!-- m:e098e2 bash:Timex import:Timex,timex -->
