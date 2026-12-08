### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...`, because the sqlc output internal/db/queries.sql.go is gitignored, so a fresh checkout fails to build the ledger package until it is generated. (Claude, after a failed command, 2026-12-08, go test failed with undefined db.Queries and db.New, generating the sqlc code made it pass, at commit ef31290; applies to the whole project) <!-- m:b2dee6 -->
