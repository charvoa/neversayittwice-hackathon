### .claude/rules/memory/src-main-resources-db-migration.md

- Every index is created with CREATE INDEX CONCURRENTLY, alone in its own migration file, with a .sql.conf next to it containing executeInTransaction=false, because DBA rule: a plain CREATE INDEX on the orders table (about 400M rows) blocked checkout for 20 minutes last month. (user, 2026-12-08, Discussing Flyway migrations in the orders service, the user stated the index migration convention, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:eaaf63 -->
