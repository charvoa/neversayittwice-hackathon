### CLAUDE.local.md

- Run `go generate ./...` before `go test ./...` on a fresh checkout, because the sqlc output internal/db/queries.sql.go is gitignored, so internal/ledger fails to build (undefined db.Queries/db.New) until it is generated. (Claude, after a failed command, 2026-12-09, running the test suite on a clean checkout where the ledger package failed to compile, at commit ef31290; applies to the whole project) <!-- m:d1fec2 -->
