### CLAUDE.local.md

- Run `sqlc generate` (or `make gen`) before `go test ./...` on a fresh checkout, because internal/db/queries.sql.go is gitignored generated code, so internal/ledger fails to build with undefined db.Queries/db.New until it is generated. (Claude, after a failed command, 2026-12-09, Running the test suite on a clean checkout hit a build failure in internal/ledger, at commit ef31290; applies to the whole project) <!-- m:8d1d17 -->
