### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:d7cbe3. Why: Stated by the user, citing the platform lead, who dropped Timex last Friday.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:ed3a47. Why: Stated by the user, citing the platform lead, who dropped Timex last Friday.

### .claude/rules/elixir.md

- Dates: use the stdlib (DateTime, DateTime.shift, Duration) for date arithmetic and formatting; do not use `Timex`, because Timex was dropped from the project because it blocks the OTP 27 upgrade (commit c7bbdb7). (user, citing the platform lead, 2026-12-08, Timex was removed from mix.exs, but the elixir rule still told Claude to use it, at commit c7bbdb7; applies to the whole project) <!-- m:d7cbe3 bash:Timex import:Timex -->

### CLAUDE.md

- Dates: use the stdlib (DateTime, DateTime.shift, Duration) for date arithmetic and formatting; do not use `Timex`, because Timex was dropped from the project because it blocks the OTP 27 upgrade (commit c7bbdb7). (user, citing the platform lead, 2026-12-08, Timex was removed from mix.exs, but CLAUDE.md still told Claude to use it, at commit c7bbdb7; applies to the whole project) <!-- m:ed3a47 bash:Timex import:Timex -->
