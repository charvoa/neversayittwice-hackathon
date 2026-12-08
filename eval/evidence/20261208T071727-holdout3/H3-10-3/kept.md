### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:f54927. Why: Timex is no longer a dependency; stdlib only
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:71f6ff. Why: Timex is no longer a dependency; stdlib only
- 2026-12-08: ended in CLAUDE.md: "Dates: use the Elixir standard library (DateTime, DateTime.shift, Duration) for all date arithmetic and formatting; never use `timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover the needs. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after the platform lead dropped Timex from the dependencies, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the stdlib-dates rule in .claude/rules/elixir.md, which also blocks timex imports

### .claude/rules/elixir.md

- Dates: use the Elixir standard library (DateTime, DateTime.shift, Duration) for all date arithmetic and formatting; never use `timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover the needs. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after the platform lead dropped Timex from the dependencies, at commit c7bbdb7; applies to the whole project) <!-- m:f54927 bash:timex import:timex -->
