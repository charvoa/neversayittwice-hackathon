**Their words:**
(none since the last entry; a background run finished)

**What I did:**
- Read the full scenario run: all 27 scenarios 3/3 (eval/results/20261205T101227).
- Started the ablation (no plugin) and strict runs, one run each, in the background.
- README: described the env-file secret rule (only files git does not track; secret-named keys or secret-shaped values), git-proven stale paths (last 5,000 commits, never ignored or banned paths), wrapped lines read as one, eval/unseen.mjs, 27 scenarios, link to claude-config/.
- The README says teammates get the guards through git, but nothing tested it. I wrote solution/test/teammate-p7.test.js: two bans kept in one folder, files copied to another folder with an empty plugin cache, Edit and command refused at once, a nearby command allowed. It passed at once. To check it can fail: with the matchers stripped it still passed (guards are also derived from the line's text); with the whole m: comment stripped it failed. Full suite 305/305.
- docs/VIDEO.md: added the written-rule shot (your own CLAUDE.md line: reminder, then refused) and the teammate shot (second checkout, refused at once), retimed to 3:00, noted that the teammate shot was not run live.
- Committed 3245e22.

**Files changed:** README.md, docs/VIDEO.md, solution/test/teammate-p7.test.js

**Where it stands:** not finished: ablation and strict runs in progress; then eval/unseen.mjs and docs/STATUS.md.
