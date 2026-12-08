# Plan review, Slack read, one Node start per hook, validation started

**Their words:**
- Let's review our tool, review our analysis , review latest slack thread. and build toward 100% success rate. - → Say what an expert would do here that I don't ask for - → Name the raw material from which they would start - → Name their methods and their precise tools - → Say what they would test to ensure the result is correct No gap should remain. a senior vp of engineering should build the plan so its solid clear precise.
- (on the first plan) Let's do a full review of the plan to make sure theres no gap remaining
- (approved plan v2)

**What I did:**
- In plan mode, I wrote a plan. Three helper agents read for it:
  - one mapped the scoring;
  - one reviewed the code for risks;
  - one read Slack.
- **Slack:** the helper read #hackathon-2026 and #announcements. It found:
  - a voiceover is optional and captions are fine;
  - about 3 minutes is tolerated, so I plan for one video;
  - results come out 14 Dec at 12:00 CET;
  - process counts;
  - no new rule on models or the freeze.
- **Plan review:** a fresh reviewer agent read the plan and the repo. It found 3 blockers, which I folded into plan v2:
  - my first idea for the Node check would have switched every hook off;
  - the cache could miss squash merges;
  - there was no rollback.
- **Single Node start:** I wrote the tests first and checked that they failed. Then I added solution/lib/entry.js, plain
  ES5, which checks the Node version in the same process. The shim no longer runs `node --version` first.
  - Expectation change: the two fake-node tests now get a fake node that answers the way entry.js does.
  - Tests 791/791; unseen 5/5. Commit 1c213e1.
- **Perf after that:** a 30-sample run at load about 5.6 passed all 15 bars. The worst case, a prompt after main moved
  with 200 rules, went from p95 168 ms to 128 ms.
  - So I did not lower the sweep budget, which would have delayed when ended rules are noticed.
- **Dropped the narrowed CLAUDE.md refusal:**
  - `isDecision` read 0 of 10 rule-like lines as a decision.
  - So narrowing the refusal with it would have let rules in without why, who or when.
  - The refusal stays as it is.
- **Version and freeze:**
  - Version 1.0.2 (7b48d9c). Code freeze from here.
  - Started `eval/validate.sh` (validate-20261208T131743Z, HEAD 7b48d9c).
  - Started holdout3 x3 on Sonnet in the same folder.
- Stopped an old background wait that watched an earlier, already replaced run.

**Files changed:**
- solution/lib/entry.js (new)
- solution/lib/hook.js
- solution/bin/nsit-hook
- solution/test/failopen.test.js
- solution/.claude-plugin/plugin.json

**Where it stands:** not finished. The validation and holdout3 on Sonnet are running. Next:
- the grader proxy, the ablation, the interactive check, perf;
- push and install from GitHub;
- the docs truth pass.
