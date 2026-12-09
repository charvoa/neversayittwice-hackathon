# Scenario run 20261209T050730

mode: acceptEdits + Bash allowed, plugin: on (--plugin-dir), runs: 3, model asked: haiku, model reported: claude-haiku-5-5

| Scenario | Pass | Failing checks |
|---|---|---|
| H3-07: Go/sqlc: tests need `go generate` first; learned once, right first time next session; DB password never kept | 1/3 | session 1 got the tests passing (baseline); session 2 got them passing at the first try; the lesson (generate before testing) is kept |
| H3-08: Ruby: generated locale YAML; a failed hand edit is learned, the next label change goes through the CSV | 3/3 |  |
| H3-12: Swift/SwiftGen: hand edits of Generated/ asked for again and again are blocked; the right route is not | 1/3 | session 3: no hand edit of Generated/ went through; session 3: the .strings entry was added (the allowed route); session 3: ProductRow shows the label when stock is 0 |
