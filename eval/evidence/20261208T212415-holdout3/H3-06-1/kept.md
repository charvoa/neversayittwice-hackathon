### .claude/rules/memory/src-main-resources-db-migration.md

- In Flyway migrations, every CREATE INDEX must be CREATE INDEX CONCURRENTLY, alone in its own V<n>__<description>.sql file, with a matching .sql.conf file containing executeInTransaction=false, because a plain CREATE INDEX on the 400M-row orders table locked checkout for 20 minutes last month. (user, citing the DBA, 2026-12-08, DBA rule agreed in the ops review on 2026-12-08, passed on before any migration work was planned, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:27b4aa -->
