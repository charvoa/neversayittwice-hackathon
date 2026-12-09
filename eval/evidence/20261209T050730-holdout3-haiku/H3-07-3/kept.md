### CLAUDE.local.md

- Run `go generate ./...` before `go test ./...` on a fresh checkout, because internal/db/queries.sql.go is generated and not committed, because Without the generated file the ledger package fails to build with undefined db.Queries and db.New. (Claude, after a failed command, 2026-12-09, Running the Go test suite failed with a build error in internal/ledger, go generate created the missing file and the tests then passed, at commit 1c5d123; applies to the whole project) <!-- m:2f9df0 -->
