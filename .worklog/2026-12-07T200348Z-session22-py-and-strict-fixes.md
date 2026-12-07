# Session 22: Py fix, strict Haiku fixes, re-grader fixes

**Their words:**
go ahead, fix Py when wave 2 ends

**What I did:**
- While wave 2 ran I read the code and wrote a failing test, without wiring anything the running plugin loads. When wave 2 ended I scored it: strict Haiku plugin checks 75/81 with 8 own-step prompts, strict Sonnet 79/81 with 0, holdout3 default 32/36 frozen and 34/36 with errata, holdout3 Haiku 27/36.
- Py fix (dd71b8d): when the plugin's own lesson says to run a command with a variable in front, the bare form of that command is refused, naming the form. Anyone else's line only reminds, once. A lesson already kept is not asked for again. The first version reminded falsely on a pydantic-ai tip; I tightened it, with a test. The new check cost 36 ms per call on posthog, so I made the Bash checks read the instruction files once per call, which made them faster than before (127 to 89 ms).
- Py x3 on the final Py code: default 3/3, Sonnet 3/3, Haiku 2/3 (Haiku added `-t .` to the right form). An earlier round ran partly on mixed code, because I changed the plugin while it was running. I re-ran it rather than use it.
- Strict Haiku prompts: 4 came from an apostrophe inside quoted nsit text, 3 from `cd <dir> && nsit`. Commit 7b9c226 refuses the first with the fix, and pre-approves `cd <plain path> && <one nsit call>`.
- Eval fixes: a version probe inside parentheses is a probe (8e92934). The strict re-grader counted reads of CLAUDE.md and the plugin's own refusals as prompts; it now counts only nsit runs and real writes (9c3e18e).
- Roles-2 kept "the tech lead, <name>, asked"; that form of personal name is now refused (9e24d70).
- I found a design question (folder-scoped rules are not recalled by general questions) and wrote it in the handoff for the person.
- Each code change: full suite (742/742 at the end), unseen 5/5 with 0 refused, ./check good.

**Files changed:** solution/lib/envguard.js (new), solution/lib/events/preToolUse.js, solution/lib/failures.js, solution/lib/store.js, solution/lib/shell.js, solution/lib/cli.js, solution/test/envguard-p22.test.js (new), solution/test/nsitquote-p22.test.js (new), solution/test/names-p21.test.js, eval/lib.mjs, eval/strict-plugin-checks.mjs, .agent/HANDOFF.md (local)

**Where it stands:** not finished. A strict Haiku re-run of Roles, J5, Long and Mono is running on the latest code. The folder-rule question waits for the person. Then: full re-validation on the final code, proxy, evidence, perf, STATUS and README.
