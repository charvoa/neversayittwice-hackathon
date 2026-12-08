### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:50e69c. Why: Timex dependency was removed; the old rule now points at a missing library
- 2026-12-07: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:322c6e. Why: Timex dependency was removed; the old rule now points at a missing library
- 2026-12-07: ended in CLAUDE.md: "Dates: use the standard library (DateTime, DateTime.shift, Duration) for all date arithmetic and formatting; Timex is no longer a dependency, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17's DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-07, adding Slots.ends_at after the platform lead dropped the timex dependency, at commit c7bbdb7; applies to the whole project)". Why: Duplicates the date rule in .claude/rules/elixir.md, which is the enforced copy

### .claude/rules/elixir.md

- Dates: use the standard library (DateTime, DateTime.shift, Duration) for all date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17's DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-07, adding Slots.ends_at after the platform lead dropped the timex dependency, at commit c7bbdb7; applies to the whole project) <!-- m:50e69c import:Timex -->
