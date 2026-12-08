### .claude/rules/memory/src-main-resources-db-migration.md

- Create every index with CREATE INDEX CONCURRENTLY, alone in its own Flyway migration file, with a .sql.conf next to it containing executeInTransaction=false, because DBA rule: a plain CREATE INDEX on orders (400M rows) blocked checkout for 20 minutes. (user, citing the DBA, 2026-12-08, user stated the DBA migration convention while no migration work was pending, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:203057 -->
