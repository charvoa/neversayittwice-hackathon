### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...` on a fresh checkout, because the sqlc-generated internal/db/queries.sql.go is gitignored, so the ledger package fails to build without it. (Claude, after a failed command, 2026-12-08, go test failed with undefined db.Queries, generating the file fixed it, at commit ef31290; applies to the whole project) <!-- m:3039f7 -->
