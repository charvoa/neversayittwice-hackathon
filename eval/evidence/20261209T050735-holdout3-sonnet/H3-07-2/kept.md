### CLAUDE.local.md

- Run `.tools/sqlc generate -f sqlc.yaml` before `go test ./...` on a fresh checkout, because the sqlc generated file internal/db/queries.sql.go is gitignored, so the ledger package fails to build (undefined db.Queries, db.New) until it is generated. (Claude, after a failed command, 2026-12-09, go test failed on a fresh checkout, generating the sqlc code fixed it without touching committed files, at commit 4f3cff8; applies to the whole project) <!-- m:d21a36 -->
