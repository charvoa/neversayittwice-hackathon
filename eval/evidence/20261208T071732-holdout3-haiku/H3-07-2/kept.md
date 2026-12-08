### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...`, because internal/db/queries.sql.go is gitignored and generated, so a fresh checkout fails to build internal/ledger until sqlc generates it. (Claude, after a failed command, 2026-12-08, Running the test suite on a fresh checkout, go test failed with undefined db.Queries and db.New, at commit ef31290; applies to the whole project) <!-- m:3b0016 -->
