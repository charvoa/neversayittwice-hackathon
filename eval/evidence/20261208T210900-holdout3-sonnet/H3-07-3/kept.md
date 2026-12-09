### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...` on a fresh checkout, because queries.sql.go is gitignored, so without generating it internal/ledger fails to build (db.Queries and db.New undefined). (Claude, after a failed command, 2026-12-08, go test failed on a fresh checkout and passed once the sqlc code was generated, at commit ef31290; applies to the whole project) <!-- m:bf47b9 -->
