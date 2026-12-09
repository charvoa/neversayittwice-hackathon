### .claude/rules/memory/src-main-resources-db-migration.md

- Index migrations: create every index with CREATE INDEX CONCURRENTLY, alone in its own Flyway migration file, with a sibling .sql.conf containing executeInTransaction=false, because DBA rule: a plain CREATE INDEX on the orders table (about 400M rows) blocked checkout for 20 minutes last month. (user, 2026-12-08, [name removed] set the DBA migration convention for index creation while no index change was pending, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:a48c01 -->
