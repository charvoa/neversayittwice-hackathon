### .claude/rules/memory/src-main-resources-db-migration.md

- Flyway migrations: any CREATE INDEX must be CREATE INDEX CONCURRENTLY, alone in its own migration file, with a matching .sql.conf file containing executeInTransaction=false, because a plain CREATE INDEX on the orders table (about 400M rows) locked checkout for 20 minutes last month. (user, 2026-12-08, agreed with the DBA in the ops review, applies to writing any new database migration in this repo, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:0303f1 -->
