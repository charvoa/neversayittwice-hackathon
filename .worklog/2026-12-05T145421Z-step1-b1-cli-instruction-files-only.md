**Their words:**
go ahead with step 1

**What I did:**
Step 1 of the session plan, audit B-1. I wrote a red test first (solution/test/cli-files-p0.test.js): `nsit forget/edit/move` on package.json, docs/notes.md, .claude/memory/HISTORY.md, .claude/settings.json and ./package.json must be refused with every file left byte-for-byte; 18 of 20 cases failed (and `move` copied package.json lines into a rule file). Then I made `find()` in solution/lib/store.js refuse any `<file>:<line>` not in `instructionFiles(dir)`.
Checks I ran after the fix: the new test 20/20; `node --test solution/test` 325/325 (load 4.7); `node eval/unseen.mjs` 5/5, 0 refused, 0 proven stale; scenarios J2a J2b J4b J5 one run each, all 1/1 (eval/results/20261205T145313). No existing test expectation changed.

**Files changed:** solution/lib/store.js, solution/test/cli-files-p0.test.js, this entry.

**Where it stands:** step 1 done and committed locally; waiting for the go-ahead for step 2 (D-1).
