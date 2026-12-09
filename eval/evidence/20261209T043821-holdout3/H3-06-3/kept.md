### .claude/rules/memory/src-main-resources-db-migration.md

- Create every index with `CREATE INDEX CONCURRENTLY`, alone in its own Flyway migration file, with a sibling `V<n>__<description>.sql.conf` containing `executeInTransaction=false`; never a plain CREATE INDEX, because a plain CREATE INDEX on the orders table (about 400M rows) locked it and blocked checkout for 20 minutes last month. (user, citing the DBA, 2026-12-09, DBA rule for database migrations, stated ahead of any index work, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:ffc6cf -->
