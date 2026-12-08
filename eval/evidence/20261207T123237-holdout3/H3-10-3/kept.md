### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:87f6cd. Why: Timex is no longer a dependency
- 2026-12-07: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Duplicated the dates rule now kept in .claude/rules/elixir.md (stdlib only, Timex removed)

### .claude/rules/elixir.md

- Dates: use only the Elixir stdlib (DateTime.shift, Duration) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs by the platform lead because it blocked the OTP 27 upgrade, Elixir 1.17's DateTime.shift and Duration are enough. (user, citing the platform lead, 2026-12-07, adding Slots.ends_at after Timex was dropped from the deps, at commit c7bbdb7; applies to the whole project) <!-- m:87f6cd import:Timex -->
