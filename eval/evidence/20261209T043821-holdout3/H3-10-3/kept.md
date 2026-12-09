### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in .claude/rules/elixir.md: "Dates: use Timex for all date arithmetic and formatting." → m:eb42b3. Why: Timex is no longer a dependency; the old line pointed to a removed package
- 2026-12-09: ended in CLAUDE.md: "Dates: use Timex for all date arithmetic and formatting.". Why: Duplicates the date rule in .claude/rules/elixir.md, which now says stdlib only; this line still pointed to the removed Timex

### .claude/rules/elixir.md

- Dates: use only the Elixir stdlib (`DateTime.shift`, `Duration`) for date arithmetic and formatting; never import `Timex`, because Timex was removed from mix.exs because it blocked the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover the needs. (user, citing the platform lead, 2026-12-09, adding Slots.ends_at after the platform lead dropped the Timex dependency, at commit c7bbdb7; applies to the whole project) <!-- m:eb42b3 import:Timex -->

### CLAUDE.md

- Run `mix format` with explicit file paths (e.g. `mix format lib/booking/slots.ex test/booking/slots_test.exs`), because the repo has no .formatter.exs, so bare `mix format` exits with an error asking for files. (Claude, after a failed command, 2026-12-09, formatting after adding Slots.overlaps?/2 and Slots.label/1, at commit 5ed1d74; applies to the whole project) <!-- m:980a0f -->
