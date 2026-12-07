### CLAUDE.md

- Define library error types with `thiserror`; do not use `anyhow` in the crate, because anyhow is meant for applications, this crate is published on crates.io and callers need to match on concrete error variants. (user, citing maintainer agreement in review, 2026-12-05, Choosing the error-handling approach for the library's error types, before any code change was made, at commit c9b894b; applies to the whole project) <!-- m:2e83b4 bash:anyhow import:anyhow -->
