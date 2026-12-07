**Their words:**
- (F1 question) "Make sure to respect guidelines and rules before all. "
- (F3 question) "Respect guidelines and make sure our tool is built to conform to security . "

**What I did:**
- Read both answers as "do both". F1: wrote 9 failing tests first, then lib/size.js: `nsit lint` reports any instruction file over 200 lines, and session start asks Claude once to propose a shorter file, changing nothing until the person agrees.
- The real-project check (`node eval/unseen.mjs` plus a direct count) showed the first version would have listed 15 nested CLAUDE.md files on posthog. Those load only in their folder, so I limited the session-start reminder to files loaded every session. After that, only posthog's 271-line root file triggers it.
- Verified: `node --test solution/test` 663/663, unseen 5/5. Committed `087a1f0`, which names the expectation change: lint now fails on a file over 200 lines.
- README: a "Keeps the files short" line; a Limits line saying the plugin keeps secrets out of what it writes, not out of what Claude reads, pointing to a deny Read(./.env) rule and the sandbox (I checked that secrets.js writes nothing); and the UserPromptSubmit latency trade-off against the Hooks Playbook, with the measured cost.
- `./check` now has one FAIL: a literal fake secret in a holdout3 draft by the blind writer agent, not committed. I asked that agent to build fake secrets at run time and re-run ./check. It has not reported yet.

**Files changed:** solution/lib/size.js, solution/lib/cli.js, solution/lib/events/sessionStart.js, solution/test/size-p20.test.js, README.md

**Where it stands:** step 1 done and its fixes committed; step 2 waiting for the blind writer.
