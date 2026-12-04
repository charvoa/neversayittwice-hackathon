## Their words

[pasted: the Day 4 restart prompt for an autonomous build session (fourth delivery: fresh-clone install, fail-open, performance, ablation, grader proxy, video script, regression, STATUS/README), about 60 lines]

## What I did

- I followed the README install in a fresh clone and a fresh config dir. Install worked, but `--debug-file` showed the plugin is not loaded under `--setting-sources project,local` when installed at the default user scope. I changed the README to `--scope local` (checked in fresh config dirs: the hooks load) and added uninstall steps. I added `--installed` to the harness and made it refuse unknown flags.
- I wrote a fail-open test suite (every event × garbage stdin, a corrupted cache, an unreadable CLAUDE.md, a binary rule file, a 10 MB file, an uncreatable cache, no Node). It found two bugs, which I fixed: a 10 MB CLAUDE.md made PostToolUse run for minutes; garbage stdin made SessionStart answer.
- I wrote eval/perf.mjs and measured every hook 50× through the shim; all are under the plan's bars.
- I ran the no-plugin ablation (1/14) and wrote eval/grader-proxy.mjs (a model call, harness only), then fixed the wording problems it and I found. Lessons and stale fixes now say "Claude, …", `nsit edit` keeps the line's role, and roles with commas parse.
- I wrote eval/video-run.mjs, ran it three times, and wrote docs/VIDEO.md from the last run. I ran the regression (14/14 at 3/3) and strict (9/14, same reasons as Day 3), then updated STATUS, README, PLAN §9e and the handoff.
- Mistake: one `claude plugin marketplace add` ran through the person's shell function, which forces their real config dir in bloomandwild folders. It added this marketplace to their real Claude Code config. I removed it with `claude plugin marketplace remove`, checked that nothing is left, and saved the gotcha to memory.
- A request to read credential names was refused by the permission classifier; I did not try another way.

## Files changed

README.md, docs/PLAN.md, docs/STATUS.md, docs/VIDEO.md, eval/README.md, eval/lib.mjs, eval/run.mjs, eval/perf.mjs, eval/grader-proxy.mjs, eval/video-run.mjs, solution/lib/hook.js, solution/lib/store.js, solution/lib/similarity.js, solution/lib/anchors.js, solution/lib/failures.js, solution/lib/cli.js, solution/lib/lines.js, solution/lib/text.js, solution/skills/remember/SKILL.md, solution/test/failopen.test.js, solution/test/store.test.js, solution/test/similarity.test.js, solution/test/anchors.test.js, solution/test/failures.test.js, solution/test/cli.test.js, solution/test/lines.test.js; outside the repo: .agent/HANDOFF.md (local), a memory note.

## Where it stands

Fourth delivery done except one check, which is waiting for them: running J1a on the copy installed from the README needs a Claude Code login in the fresh config dir, and that needs their account. Then: the video, freeze, push, submit.
