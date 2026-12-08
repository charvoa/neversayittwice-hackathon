### .claude/rules/memory/src-main-resources-db-migration.md

- Create every index with `CREATE INDEX CONCURRENTLY`, alone in its own Flyway migration file, with a `.sql.conf` beside it containing `executeInTransaction=false`, because DBA rule: a plain CREATE INDEX on the 400M-row orders table blocked checkout for 20 minutes. (user, citing the DBA, 2026-12-08, user stated the migration convention for indexes, no migration being written yet, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:2e6080 -->
