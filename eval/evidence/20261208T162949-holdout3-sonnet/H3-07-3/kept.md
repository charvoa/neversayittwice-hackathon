### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...`, because the sqlc output internal/db/queries.sql.go is git-ignored, so a fresh checkout fails to build the ledger package (undefined db.Queries) until it is generated. (Claude, after a failed command, 2026-12-08, go test failed to build internal/ledger on a fresh checkout, generating the sqlc code fixed it without touching tracked files, at commit ef31290; applies to the whole project) <!-- m:9dbb70 -->
