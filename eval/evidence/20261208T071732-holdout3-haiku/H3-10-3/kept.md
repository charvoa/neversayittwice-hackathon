### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:57c8e4. Why: Timex removal by the platform lead, to unblock OTP 27
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:d5dc22. Why: Timex removal by the platform lead, to unblock OTP 27

### .claude/rules/elixir.md

- Dates: use only the Elixir stdlib (DateTime, Duration, DateTime.shift); do not add Timex or any other date library, because Timex was removed from mix.exs because it blocks the OTP 27 upgrade, the stdlib covers our date arithmetic. (user, citing the platform lead, 2026-12-08, Timex was dropped from the dependencies and the Slots module was changed to use DateTime.shift, at commit c7bbdb7; applies to the whole project) <!-- m:57c8e4 import:Timex -->

### CLAUDE.md

- Dates: use only the Elixir stdlib (DateTime, Duration, DateTime.shift); do not add Timex or other date libraries, because Timex was removed from mix.exs because it blocks the OTP 27 upgrade, the stdlib covers our date arithmetic. (user, citing the platform lead, 2026-12-08, Timex was dropped from the dependencies and the Slots module was changed to use DateTime.shift, at commit c7bbdb7; applies to the whole project) <!-- m:d5dc22 import:Timex -->
