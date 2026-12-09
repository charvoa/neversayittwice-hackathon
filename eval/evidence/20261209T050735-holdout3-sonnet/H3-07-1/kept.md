### CLAUDE.local.md

- Run `.tools/sqlc generate` before `go test ./...`, because the sqlc output internal/db/queries.sql.go is gitignored, so a fresh checkout fails to build internal/ledger (undefined db.Queries, db.New) until it is generated. (Claude, after a failed command, 2026-12-09, go test failed on a clean checkout, generating the code made it pass without touching tracked files, at commit 2078569; applies to the whole project) <!-- m:6d5b65 -->
