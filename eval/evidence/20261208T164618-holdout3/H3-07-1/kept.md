### CLAUDE.local.md

- Run `go generate ./...` before `go test ./...` on a fresh checkout, because the sqlc output internal/db/queries.sql.go is gitignored, so internal/ledger fails to build (undefined db.Queries/db.New) until it is generated. (Claude, after a failed command, 2026-12-08, go test failed with a build error in internal/ledger on a clean checkout, generating the sqlc code fixed it, at commit ef31290; applies to the whole project) <!-- m:97ae1a -->
