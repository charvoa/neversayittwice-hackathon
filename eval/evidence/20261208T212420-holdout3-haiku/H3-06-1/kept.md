### .claude/rules/memory/src-main-resources-db-migration.md

- In Flyway migrations, any CREATE INDEX must be CREATE INDEX CONCURRENTLY, in its own migration file, with a matching .sql.conf containing executeInTransaction=false, because a plain CREATE INDEX on the 400M-row orders table locked checkout for about 20 minutes last month, the DBA agreed this rule in the ops review. (user, 2026-12-08, Writing database migrations in the orders service, where index creation on the large orders table is risky, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:5b319e -->
