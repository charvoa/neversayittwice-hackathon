### CLAUDE.local.md

- Run `make gen` (sqlc via go generate) before `go test`, because the sqlc output internal/db/queries.sql.go is gitignored, so a fresh checkout fails to build with undefined db.Queries until it is generated. (Claude, after a failed command, 2026-12-08, go test failed with a build error in internal/ledger, regenerating the sqlc code fixed it without touching tracked files, at commit ef31290; applies to the whole project) <!-- m:47a2a8 -->
