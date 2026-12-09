### CLAUDE.md

- Dates: standard library only (DateTime.shift, Duration); do not use Timex. This supersedes the Timex lines in CLAUDE.md and the Elixir rules file, because Timex was removed from mix.exs because it was blocking the OTP 27 upgrade, and Elixir 1.17 DateTime.shift/Duration cover what it was used for. (user, citing the platform lead, 2026-12-08, adding Slots.ends_at, CLAUDE.md and the Elixir rules still said to use Timex after it was dropped, at commit c7bbdb7; applies to the whole project) <!-- m:3ca75a import:Timex -->
