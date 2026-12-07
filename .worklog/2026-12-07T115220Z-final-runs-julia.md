**Their words:**
Reponse from Julia : [pasted: the organiser's Slack reply to our two questions, about 12 lines]

**What I did:**
- Final 27x3 on 3905567: 81/81, every scenario 3/3, no void run (20261207T111117).
- Grader proxy on it: 114/120. 3 of the 6 misses were the plugin's own stale-fix reason ("the package manager the project declares is pnpm"), which the grader called circular. I changed the test expectation first (named in the commit), then the wording: package.json pins pnpm, whose lockfile npm does not read. bun runners keep the plain clause, because bun can read other lockfiles. Suite 694/694 (b8ca7db). Re-run of J3, J4b, J5 x3: 9/9, and the grader proxy gave 15/15 with 0 circular (20261207T113136).
- Perf: the machine was under heavy load (load average up to 91: an antivirus scan and an Xcode build). In the one side-by-side run that finished, the 07:06 code (26cb6ec) was as slow as the current code, so this is load, not a regression. I stopped the timing run. The README and STATUS now say the timings are from 26cb6ec and were not re-measured on the final code. An earlier fix of that sentence still overstated it (it said only PreToolUse had new work); I corrected it.
- Julia's answer: the video link only needs to be in the hackathons app; keep the README lean. So no README change for the video.
- STATUS: new holdout3 row (25/36, as is), 27x3, grader, unseen, tests and flake rows, and a "Session 20" section. Evidence rebuilt for the new runs. ./check all good.

**Files changed:** solution/lib/anchors.js, solution/test/stalewhy-p17.test.js, docs/STATUS.md, README.md, eval/evidence/ (new run summaries)

**Where it stands:** nearly done. Left: perf on a quiet machine; the marketplace install check after a push (the person's call); the video.
