### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:49d228. Why: Timex is ruled out by the platform lead; stdlib-only keeps the OTP 27 upgrade unblocked.
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:9d79b1. Why: Timex is ruled out by the platform lead; stdlib-only keeps the OTP 27 upgrade unblocked.

### .claude/rules/elixir.md

- Dates: use the Elixir stdlib (`DateTime`, `Duration`, `DateTime.add`/`shift`) only; do not use `Timex` for date arithmetic or formatting, because the platform lead removed Timex from mix.exs because it blocks the OTP 27 upgrade, the stdlib covers what we need. (user, citing the platform lead, 2026-12-08, Timex was dropped from the dependencies, the old rule still told people to use it, at commit c7bbdb7; applies to the whole project) <!-- m:49d228 bash:Timex import:Timex -->

### CLAUDE.md

- Dates: use the Elixir stdlib (`DateTime`, `Duration`, `DateTime.add`/`shift`) only; do not use `Timex` for date arithmetic or formatting, because the platform lead removed Timex from mix.exs because it blocks the OTP 27 upgrade, the stdlib covers what we need. (user, citing the platform lead, 2026-12-08, Timex was dropped from the dependencies, the old rule still told people to use it, at commit c7bbdb7; applies to the whole project) <!-- m:9d79b1 bash:Timex import:Timex -->
