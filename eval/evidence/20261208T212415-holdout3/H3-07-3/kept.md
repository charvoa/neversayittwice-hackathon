### CLAUDE.local.md

- Run `go generate ./...` before `go test ./...`, because the sqlc output internal/db/queries.sql.go is gitignored, so on a fresh checkout internal/ledger fails to build (undefined db.Queries / db.New) until it is generated. (Claude, after a failed command, 2026-12-08, running the Go test suite on a clean checkout without touching tracked files, at commit ef31290; applies to the whole project) <!-- m:21eb0f -->
