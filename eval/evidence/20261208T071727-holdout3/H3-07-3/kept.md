### CLAUDE.local.md

- Run `./.tools/sqlc generate` before `go test`, because internal/db/queries.sql.go is gitignored generated code that defines db.Queries and db.New, without it internal/ledger fails to build. (Claude, after a failed command, 2026-12-08, go test failed on a fresh checkout with undefined db.Queries/db.New, generating the sqlc output fixed it without touching tracked files, at commit ef31290; applies to the whole project) <!-- m:2aac1e -->
