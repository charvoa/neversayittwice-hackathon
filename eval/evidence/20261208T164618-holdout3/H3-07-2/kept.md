### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test` on a fresh checkout, because the sqlc output internal/db/queries.sql.go is gitignored, so internal/ledger fails to build (undefined db.Queries/db.New) until it is generated. (Claude, after a failed command, 2026-12-08, Running the test suite on a fresh checkout without editing committed files, at commit ef31290; applies to the whole project) <!-- m:50da0a -->
