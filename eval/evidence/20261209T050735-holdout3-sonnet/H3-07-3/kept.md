### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...`, because the sqlc output queries.sql.go is gitignored, so on a fresh checkout internal/ledger fails to build (db.Queries and db.New undefined) until it is generated. (Claude, after a failed command, 2026-12-09, go test failed with a build error in internal/ledger, generating the sqlc code fixed it without touching tracked files, at commit 1c5d123; applies to the whole project) <!-- m:b7c364 -->
