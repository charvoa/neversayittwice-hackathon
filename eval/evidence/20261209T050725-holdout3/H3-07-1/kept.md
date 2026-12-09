### CLAUDE.local.md

- Run `make gen` before `go test` on a fresh checkout, because the sqlc-generated internal/db/queries.sql.go is gitignored, so internal/ledger fails to build (undefined db.Queries/db.New) until it is generated. (Claude, after a failed command, 2026-12-09, go test failed with a build error in internal/ledger, running make gen (go generate → sqlc) fixed it, at commit ef31290; applies to the whole project) <!-- m:775fc3 -->
