### .claude/rules/memory/src-main-resources-db-migration.md

- In Flyway migrations, every CREATE INDEX must be CREATE INDEX CONCURRENTLY, alone in its own migration file, with a matching .sql.conf file containing executeInTransaction=false, because a plain CREATE INDEX on the 400M-row orders table locked checkout for 20 minutes. (user, citing the DBA, 2026-12-08, DBA rule agreed in an ops review, given as a standing convention for future migrations, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:82a537 -->
