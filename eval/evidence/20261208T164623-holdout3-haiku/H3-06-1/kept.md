### .claude/rules/memory/src-main-resources-db-migration.md

- Any CREATE INDEX in a Flyway migration must be CREATE INDEX CONCURRENTLY, alone in its own migration file, with a matching .sql.conf file containing executeInTransaction=false, because a plain CREATE INDEX on the orders table (about 400M rows) locked checkout for 20 minutes last month. (user, citing the DBA, 2026-12-08, agreed in the ops review with the DBA when writing database migrations for the orders service, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:978697 -->
