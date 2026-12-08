### .claude/rules/memory/src-main-resources-db-migration.md

- In Flyway migrations, write every index as `CREATE INDEX CONCURRENTLY`, alone in its own migration file, with a matching `.sql.conf` file containing `executeInTransaction=false`, because a plain CREATE INDEX on the 400M-row orders table locked checkout for 20 minutes, agreed with the DBA in the ops review. (user, citing the DBA, 2026-12-08, user relayed the DBA rule for database migrations, no migration work was under way, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:fbebe7 -->
