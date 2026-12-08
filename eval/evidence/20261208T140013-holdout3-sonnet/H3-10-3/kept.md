### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:b0e309. Why: Stale rule contradicted the dependency removal
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:a00234. Why: Stale rule contradicted the dependency removal
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use only the Elixir stdlib (DateTime.shift, Duration); Timex is not a dependency, because Timex was removed from mix.exs by the platform lead because it blocked the OTP 27 upgrade, and Elixir 1.17 stdlib covers the need. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after Timex was dropped, the old rule still said to use Timex, at commit c7bbdb7; applies to the whole project)". Why: Duplicate of the identical Timex-removal rule in CLAUDE.md

### CLAUDE.md

- Dates: use only the Elixir stdlib (DateTime.shift, Duration); Timex is not a dependency, because Timex was removed from mix.exs by the platform lead because it blocked the OTP 27 upgrade, and Elixir 1.17 stdlib covers the need. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at after Timex was dropped, the old rule still said to use Timex, at commit c7bbdb7; applies to the whole project) <!-- m:a00234 -->
