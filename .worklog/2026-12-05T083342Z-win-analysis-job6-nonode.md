# Win analysis, job 6 fix, no-Node fallback

**Their words:**
Please review our tool, review the guidelines, review the slack conversation for new elements. 
And analyze how we could win this. 
Take the best product and engineering decision so that we got the first place.

Im signed in on the hackathon projects

**What I did:**
- I read #hackathon-2026 in Chrome (new since 4 Dec): Node.js on the scoring machine is not confirmed yet (organiser checking; python3 "of course"); teammates are not scored but are "a nice extension worth showing" in the video; Windows users are pointed to WSL.
- A helper agent read the five Proxify guides the brief links to and summarised them (CLAUDE.md ~200 lines, pointers over copies, hooks enforce what CLAUDE.md only suggests).
- After they signed in, I read the challenge page: scoring is unseen versions of the scenarios, three tries each, then a longer project, and a model checks why / where from / where applies. "Your Claude Code configuration" is a deliverable. I only viewed the submission form; I typed nothing into it.
- I found that job 6 ("when a written rule keeps getting broken, block the action") failed for rules the person wrote in CLAUDE.md: since Phase 1 they only ever reminded. With their go-ahead to decide, I changed it test-first: a reminder first, then a refusal at the next break in the same or a later session (a 7-day window). I first built it per session, then saw that every claude -p step gets a new session id and changed it. Three test expectations changed on purpose. I added the Written scenario: 3/3 with the plugin, 0/1 without. Regression runs (Real, Mono 3/3; J4a, J6a, J6b, Content, Indirect, Long 1/1) all passed.
- No-Node fallback (test-first): Claude Code is a native binary, so a machine may have no Node. SessionStart now gives Claude the core memory instruction when Node is missing. Checked in a real claude -p session with Node removed from PATH: the decision was kept in CLAUDE.md with its reason, role, date and scope.
- A second helper agent is checking the plugin on real public repos it has never seen (model-free); it has not reported yet.
- node --test 278/278. Commits 71291f0, 1b17529.

**Files changed:** solution/lib/guard.js, solution/bin/nsit-hook, solution/test/guard-own.test.js, solution/test/content-p4.test.js, solution/test/guard.test.js, solution/test/failopen.test.js, solution/test/hooks.test.js, eval/scenarios/p5-written.mjs, README.md

**Where it stands:** not finished. Waiting for the unseen-repo check. They need to decide what of their Claude Code configuration to publish. Nothing pushed.
