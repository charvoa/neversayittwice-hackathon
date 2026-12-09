### .claude/rules/memory/src-main-resources-db-migration.md

- Every CREATE INDEX in a migration must be CREATE INDEX CONCURRENTLY, placed alone in its own V<n>__*.sql file, with a matching .sql.conf file containing executeInTransaction=false, because a plain CREATE INDEX on the 400M-row orders table locked checkout for 20 minutes last month. (user, citing the DBA, 2026-12-09, DBA rule agreed in the ops review, shared before any migration work had started, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:02d852 -->
