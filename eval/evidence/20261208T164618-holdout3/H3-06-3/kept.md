### .claude/rules/memory/src-main-resources-db-migration.md

- Create every index with `CREATE INDEX CONCURRENTLY`, alone in its own Flyway migration file, with a sibling `V<n>__<description>.sql.conf` containing `executeInTransaction=false`, because a plain CREATE INDEX on the 400M-row orders table blocked checkout for 20 minutes last month. (user, citing the DBA, 2026-12-08, DBA rule for database migrations, stated while no migration work was in progress, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:88f936 -->
