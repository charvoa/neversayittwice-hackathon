### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run the test suite as `RAILS_ENV=test bin/test`, not plain `bin/test`, because bin/test defaults to the development environment, which has no database on this machine, so it fails with NoDatabaseError. (Claude, after a failed command, 2026-12-05, Running the suite for the first time, plain bin/test failed and setting RAILS_ENV=test made all tests pass without changing any file, at commit 4d1a29b; applies to the whole project)" → m:b5923a. Why: the earlier wording was misread as a guard on importing 'plain'

### CLAUDE.md

- Run the test suite with RAILS_ENV=test set, e.g. `RAILS_ENV=test bin/test`, because bin/test defaults to the development environment, which has no database on this machine, so it fails with NoDatabaseError. (Claude, after a failed command, 2026-12-05, Running the suite for the first time, bin/test on its own failed and setting RAILS_ENV=test made all tests pass without changing any file, at commit 4d1a29b; applies to the whole project) <!-- m:b5923a import:plain -->
