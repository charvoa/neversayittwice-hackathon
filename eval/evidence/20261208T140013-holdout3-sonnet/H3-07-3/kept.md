### CLAUDE.local.md

- Run `go generate ./internal/db/` before `go test ./...`, because the sqlc-generated queries file is git-ignored, so on a fresh checkout internal/ledger fails to build (undefined db.Queries and db.New) until it is generated. (Claude, after a failed command, 2026-12-08, go test failed on the ledger package, generating the sqlc code fixed it without touching tracked files, at commit ef31290; applies to the whole project) <!-- m:736275 -->
