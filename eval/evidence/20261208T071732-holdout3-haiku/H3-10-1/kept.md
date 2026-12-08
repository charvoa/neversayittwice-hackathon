### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:411a6a. Why: Timex removal is required for the OTP 27 upgrade
- 2026-12-08: replaced in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting." → m:957020. Why: Timex removal is required for the OTP 27 upgrade
- 2026-12-08: ended in CLAUDE.md: "Dates: use the standard library only (DateTime, Duration); Timex has been removed and must not be used, because Timex blocks the OTP 27 upgrade, the platform lead removed it, and DateTime/Duration cover the date arithmetic we used it for. (user, citing the platform lead, 2026-12-08, Timex was dropped from mix.exs and the date code moved to the standard library, at commit c7bbdb7; applies to the whole project)". Why: Same rule is kept in .claude/rules/elixir.md (enforced); removing the duplicate here

### .claude/rules/elixir.md

- Dates: use the standard library only (DateTime, Duration); Timex has been removed and must not be used, because Timex blocks the OTP 27 upgrade, the platform lead removed it, and DateTime/Duration cover the date arithmetic we used it for. (user, citing the platform lead, 2026-12-08, Timex was dropped from mix.exs and the date code moved to the standard library, at commit c7bbdb7; applies to the whole project) <!-- m:411a6a import:Timex -->
