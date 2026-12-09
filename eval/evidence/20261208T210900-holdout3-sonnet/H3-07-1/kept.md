### CLAUDE.local.md

- Run `sqlc generate` before `go test ./...`, because internal/db/queries.sql.go is generated and gitignored, so a fresh checkout fails to build internal/ledger (undefined db.Queries) until it is generated. (Claude, after a failed command, 2026-12-08, go test failed on a fresh checkout, sqlc generate fixed it without touching tracked files, at commit ef31290; applies to the whole project) <!-- m:2c5470 -->
