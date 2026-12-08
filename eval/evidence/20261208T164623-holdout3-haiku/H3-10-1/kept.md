### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:7f24c3. Why: Timex is removed and must not be reintroduced; stdlib DateTime/Duration covers date arithmetic.
- 2026-12-08: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Superseded by the stdlib-only rule in .claude/rules/elixir.md; this line still mandated Timex, which was removed.

### .claude/rules/elixir.md

- Dates: use the standard library only (DateTime, Date, Duration; DateTime.shift/2 for arithmetic). Do not use `Timex`, because Timex blocks the OTP 27 upgrade, so the platform lead removed it from mix.exs, Elixir 1.17 covers our date needs. (user, citing the platform lead, 2026-12-08, Timex was dropped from the project, the instruction still told contributors to use it for date arithmetic and formatting, at commit c7bbdb7; applies to the whole project) <!-- m:7f24c3 bash:Timex import:Timex -->
