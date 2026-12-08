### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:39abce. Why: replaces the old use-Timex rule, which now contradicts the codebase
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:e9c84c. Why: replaces the old use-Timex rule, which now contradicts the codebase
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use only the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover the need. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after the platform lead dropped the timex dependency, at commit c7bbdb7; applies to the whole project)". Why: duplicate of the same date rule in CLAUDE.md

### CLAUDE.md

- Dates: use only the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover the need. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after the platform lead dropped the timex dependency, at commit c7bbdb7; applies to the whole project) <!-- m:e9c84c import:Timex -->
