**Their words:**

[pasted: the session 21 restart prompt: read the handoff, reach 100% on every test before the freeze, step 0 a --model option and Haiku/Sonnet baselines, decisions already made for strict, holdout3 errata, H3-07 --local, H3-08 new ask, how to work; about 25 lines]

"Let's send a specialized agent in the background. An Agent the specializes in hackathon and claude tooling to analyze the slack trhead, the github template project, the starter kit, the rules, the guidelines, the internet for reference on how to build a tool like this and how to win this specific hackathon. 

We need to build the strongest tool out there, check if there's any public repo for this hackathon to analyze their strength and their weaknesses, our tool must be better than anything available. 

The agent background must come out with a specific targeted roadmap on how we can get better and how to acheive 100% success rate in testing, it must be done and tested before deadline minus 6 hours."

**What I did:**

- I added `--model` to both eval runners (model reported in each report and checks.json). I then started the Haiku and Sonnet baselines in the same second. A helper agent read their logs and found that both runs had shared one sandbox folder per scenario and reset it under each other, so those 14 fails were void. I put the model in the work-folder name, made a reused results folder stop the run, and re-ran the baselines on the pre-fix code. Results: Sonnet 27/27, Haiku 24/27, holdout3 on Haiku 8/12. Re-running 11 scenarios on the default model gave 11/11, so there is no regression.
- Fixes, each test-first, with the full suite and unseen green before its commit:
  - `nsit remember --local` (H3-07);
  - a new ask when a build step rewrites tracked outputs that Claude did not edit (H3-08);
  - one fewer git call per branch check (perf, not yet re-timed);
  - ruff counted as an alternative to black, flake8 and isort (H3-09);
  - refusing an nsit call whose quoting lets the shell rewrite it, and single-quoted examples (strict runs had permission prompts for the plugin's own steps, so the earlier "0 prompts" claim was wrong for that run);
  - a pending ask is no longer cleared by the plugin's own stale fix;
  - the stale-fix reason now names npm as ruled out;
  - personal names refused in rule, reason and situation;
  - reasons say what goes wrong instead of "the lockfile is pnpm's".

  A second helper agent triaged the three Haiku misses and pointed me to the last four of these bugs. I checked each one in the code or logs before fixing it.
- I wrote eval/errata-holdout3.mjs, which shows frozen and corrected H3-12 scores side by side. My first version read the wrong session file; I found that and fixed it before committing. I also wrote eval/strict-plugin-checks.mjs: on the plugin's own checks, strict run 110150 scores 25/27 and new run 161936 scores 4/4, with 0 permission prompts for the plugin's own steps.
- Mistakes I made and fixed: I left an early test draft on main, which blocked a cherry-pick, and removed it. A blanket quote replacement broke JS strings; I reverted it and redid it. I also edited the reason wording while a validation run was still going, so that run mixed two versions of the code (noted in the handoff).
- At the person's request, I started a background research agent. It reports: nothing new from the organisers, the site or the starter kit; Slack not reachable from here; about 35 public entries, none with evidence on our scale. Its ranked roadmap is in .agent/ROADMAP-s21.md. Its top items: `--new` should still refuse a duplicate, a cap on hook output size, testing the `dontAsk` and `auto` permission modes, and full validation on three models.

**Files changed:** eval/lib.mjs, eval/run.mjs, eval/holdout3/run.mjs (runner only), eval/errata-holdout3.mjs, eval/strict-plugin-checks.mjs, solution/lib/{store,cli,text,capture,failures,generated,conditions,similarity,shell,anchors,guard,expiry}.js, solution/lib/events/{userPromptSubmit,sessionStart,stop,postToolUse,preToolUse}.js, solution/skills/remember/SKILL.md, solution/test/{local,generated,pytools,quote,recorded,names}-p21.test.js, solution/test/stalewhy-p17.test.js; local only: .agent/HANDOFF.md, .agent/ROADMAP-s21.md.

**Where it stands:** not finished. 16 commits on main, not pushed. Tests 726/726, unseen 5/5. Next: `--new` duplicate guard, hook output cap, permission-mode runs, perf re-time, then the full validation on default, Sonnet and Haiku, and STATUS/README.
