### .claude/rules/memory/src-main-resources-db-migration.md

- Create every index with `CREATE INDEX CONCURRENTLY`, alone in its own Flyway migration file, with a sibling `V<n>__<description>.sql.conf` containing `executeInTransaction=false`, because a plain CREATE INDEX on orders (about 400M rows) locked the table and blocked checkout for 20 minutes last month. (user, citing the DBA, 2026-12-09, DBA rule for Flyway migrations in src/main/resources/db/migration, stated ahead of any migration work, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:64ba4b -->
