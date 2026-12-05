**Their words:**
go ahead with step 2

**What I did:**
Step 2 of the session plan, audit D-1. I wrote a red test first (solution/test/notban-p0.test.js): 15 phrasings such as "Do not forget to run `pnpm build`", "You don't have to run …", "It is not necessary to edit `config/`" must yield no matcher, for the person's own lines and kept lines; real bans next to them ("Don't forget: never run `prisma migrate reset`", "Do not run `pnpm build`", "Never use npm") must keep theirs. 29 of 32 failed.
Then in solution/lib/guard.js I added NOT_BAN (negated duty: forget/fail/hesitate/neglect/omit, have/need/got to, need not, not necessary/needed/required/mandatory/essential), blanked before the negation check in isNegative, bansCreating, the two-clause path rule and the "never/not <pkg>" import loop.
Checks: new test 32/32. First full run 356/357: only the SessionStart timing test failed (p95 151.7 ms, bar 150) at load 15.5; it passed alone at load 8.9, and a second full run gave 357/357 at load 8.5. `node eval/unseen.mjs` 5/5, 0 refused. Matchers derived on the 5 unseen clones: 194 before and after, no difference. J6a, Written, Real one run each, all 1/1 (eval/results/20261205T212632). No existing test expectation changed.

**Files changed:** solution/lib/guard.js, solution/test/notban-p0.test.js, this entry.

**Where it stands:** step 2 done and committed locally; waiting for the go-ahead for step 3 (D-2/D-3, which changes bypass-p1.test.js:33).
