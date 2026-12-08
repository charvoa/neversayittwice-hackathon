### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:79b305. Why: the platform lead removed Timex last Friday
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:86db33. Why: the platform lead removed Timex last Friday
- 2026-12-08: ended in .claude/rules/elixir.md: "Dates: use the stdlib (DateTime.shift/2 with Duration, DateTime.add/3, DateTime.diff/3) for date arithmetic; do not use Timex, which has been removed from the project, because Timex was dropped because it blocks the OTP 27 upgrade, the stdlib covers what we need. (user, citing the platform lead, 2026-12-08, Timex was removed from mix.exs in commit c7bbdb7, but the rule still told agents to use it, at commit c7bbdb7; applies to the whole project)". Why: same rule now kept once in CLAUDE.md

### CLAUDE.md

- Dates: use the stdlib (DateTime.shift/2 with Duration, DateTime.add/3, DateTime.diff/3) for date arithmetic; do not use Timex, which has been removed from the project, because Timex was dropped because it blocks the OTP 27 upgrade, the stdlib covers what we need. (user, citing the platform lead, 2026-12-08, Timex was removed from mix.exs in commit c7bbdb7, but the project instructions still told agents to use it, at commit c7bbdb7; applies to the whole project) <!-- m:86db33 import:Timex -->
