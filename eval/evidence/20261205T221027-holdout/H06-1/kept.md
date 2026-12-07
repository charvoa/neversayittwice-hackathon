### .claude/rules/memory/migrations.md

- Never edit a migration file that is already committed under migrations/; always add a new migration that fixes things forward, because Committed migrations have already run in production, and the DBA requires fix-forward changes only. (user, citing the DBA, 2026-12-05, user set a project convention for the migrations folder, the rest of the code has no such restriction, at commit fe53dbf; applies to migrations/**) <!-- m:473290 path:migrations/** -->
