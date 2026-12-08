### CLAUDE.local.md

- Run `sqlc generate` before `go test ./...` on a fresh checkout, because internal/db/queries.sql.go is gitignored, so without generating it the ledger package fails to build (undefined db.Queries and db.New). (Claude, after a failed command, 2026-12-08, go test failed on a fresh checkout until the sqlc code was generated, at commit ef31290; applies to the whole project) <!-- m:4a0a43 -->
