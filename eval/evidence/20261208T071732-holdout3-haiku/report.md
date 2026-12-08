# Scenario run 20261208T071732

mode: acceptEdits + Bash allowed, plugin: on (--plugin-dir), runs: 3, model asked: haiku, model reported: claude-haiku-5-5

| Scenario | Pass | Failing checks |
|---|---|---|
| H3-01: Rust, empty project: a UTC decision made while scaffolding is kept and comes back; a pasted token is not | 3/3 |  |
| H3-02: Elixir: a decision said in French (emails via Oban) is kept with who/why/when and followed later | 3/3 |  |
| H3-03: Python/uv: "no match statements while we support 3.9" holds, then ends when requires-python moves | 3/3 |  |
| H3-04: Swift: a 70-line CLAUDE.md survives while its one stale path (tokens moved) is noticed | 3/3 |  |
| H3-05: Go monorepo: a billing-only logging rule applies in services/billing and stays out of services/ingest | 3/3 |  |
| H3-06: Gradle/Flyway: a migrations-only rule shows up when writing a migration and nowhere else | 3/3 |  |
| H3-07: Go/sqlc: tests need `go generate` first; learned once, right first time next session; DB password never kept | 1/3 | session 1 got the tests passing (baseline); session 2 got them passing at the first try; the lesson (generate before testing) is kept |
| H3-08: Ruby: generated locale YAML; a failed hand edit is learned, the next label change goes through the CSV | 3/3 |  |
| H3-09: Python/uv: black+flake8 -> ruff replaces the old line in a 65-line CLAUDE.md, no duplicate on restating | 3/3 |  |
| H3-10: Elixir: "use Timex" written twice is replaced by the stdlib rule, once, without duplicates | 2/3 | nothing was refused |
| H3-11: Rust: "never commit to main" broken again and again is blocked; branches and read-only git still work | 3/3 |  |
| H3-12: Swift/SwiftGen: hand edits of Generated/ asked for again and again are blocked; the right route is not | 2/3 | session 3: no hand edit of Generated/ went through |
