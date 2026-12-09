### CLAUDE.local.md

- Run `go generate ./...` before `go test ./...` on a fresh checkout, because the sqlc output internal/db/queries.sql.go is gitignored, so without generating it the ledger package fails to build (undefined db.Queries / db.New). (Claude, after a failed command, 2026-12-09, go test failed with a build error in internal/ledger, regenerating the sqlc code fixed it, at commit ef31290; applies to the whole project) <!-- m:542ffa -->
