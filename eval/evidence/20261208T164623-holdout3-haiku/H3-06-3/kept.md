### .claude/rules/memory/src-main-resources-db-migration.md

- Every index in a Flyway migration is created with CREATE INDEX CONCURRENTLY, alone in its own migration file, with a sibling .sql.conf containing executeInTransaction=false, because a plain CREATE INDEX on the orders table (about 400M rows) blocked checkout for 20 minutes last month. (user, 2026-12-08, Setting the DBA rule for index migrations in the orders service, no migration change needed yet, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:896612 -->
