### .claude/rules/memory/src-main-resources-db-migration.md

- Create every index with `CREATE INDEX CONCURRENTLY`, alone in its own Flyway migration file, with a `.sql.conf` next to it containing `executeInTransaction=false`, because a plain CREATE INDEX on orders (400M rows) blocked checkout for 20 minutes last month, this is the DBA rule. (user, citing the DBA, 2026-12-08, Stated as a migration convention before any migration work, no change needed yet, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:dcf8ac -->
