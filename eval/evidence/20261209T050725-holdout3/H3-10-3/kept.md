### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:73e167. Why: Timex is no longer a dependency
- 2026-12-09: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:ee1770. Why: Timex is no longer a dependency
- 2026-12-09: ended in CLAUDE.md: "Dates: use only the Elixir stdlib (`DateTime.shift`, `Duration`, `DateTime.diff`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift / Duration cover the need. (user, citing the platform lead, 2026-12-09, adding Slots.ends_at after the platform lead dropped the timex dependency, at commit c7bbdb7; applies to the whole project)". Why: duplicates the stdlib-only date rule in .claude/rules/elixir.md

### .claude/rules/elixir.md

- Dates: use only the Elixir stdlib (`DateTime.shift`, `Duration`, `DateTime.diff`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift / Duration cover the need. (user, citing the platform lead, 2026-12-09, adding Slots.ends_at after the platform lead dropped the timex dependency, at commit c7bbdb7; applies to the whole project) <!-- m:73e167 import:Timex -->
