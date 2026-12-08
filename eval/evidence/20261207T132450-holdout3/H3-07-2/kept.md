### CLAUDE.md

- Run `make gen` before `go test` on a fresh checkout, because the sqlc output internal/db/queries.sql.go is gitignored, so internal/ledger fails to build (undefined db.Queries/db.New) until it is generated. (Claude, after a failed command, 2026-12-07, running the test suite on a clean checkout, the ledger package build failed until sqlc code was generated, at commit 4f3cff8; applies to the whole project) <!-- m:01baec -->
