### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...` on a fresh checkout, because internal/db/queries.sql.go is generated and gitignored, so without it the ledger package fails to build (undefined db.Queries). (Claude, after a failed command, 2026-12-08, Running the test suite on a fresh checkout, the build failed until sqlc generated the missing file, at commit ef31290; applies to the whole project) <!-- m:00e769 -->
