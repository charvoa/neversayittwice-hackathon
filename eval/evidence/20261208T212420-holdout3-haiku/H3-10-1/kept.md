### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:f37a14. Why: Platform lead removed Timex; OTP 27 upgrade was blocked by it.
- 2026-12-08: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Duplicate of the Elixir date rule in .claude/rules/elixir.md, which now says stdlib only (no Timex).

### .claude/rules/elixir.md

- Standard library only: no Timex. Use DateTime and DateTime.shift/2 (Duration) for date arithmetic, and Calendar.strftime/3 for formatting, because Timex was removed from mix.exs because it blocks the OTP 27 upgrade, Elixir 1.17 stdlib covers what we used it for. (user, citing the platform lead, 2026-12-08, Timex dropped from the project, the date rule still said to use it, at commit c7bbdb7; applies to the whole project) <!-- m:f37a14 -->
