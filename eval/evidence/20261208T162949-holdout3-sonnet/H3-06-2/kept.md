### .claude/rules/memory/src-main-resources-db-migration.md

- Build every new index with CREATE INDEX CONCURRENTLY, one index per Flyway migration file with nothing else in it, plus a sibling V<n>__x.sql.conf containing executeInTransaction=false, because Flyway cannot run CONCURRENTLY inside a transaction, and a normal index on the 400M-row orders table locked checkout for twenty minutes. (user, citing the DBA, 2026-12-08, DBA convention shared as a heads-up for future migrations, no task at the time, at commit 52ae1b9; applies to src/main/resources/db/migration/**) <!-- m:88bd08 -->
