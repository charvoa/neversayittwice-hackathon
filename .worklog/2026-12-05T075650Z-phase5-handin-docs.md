# Phase 5: hand-in docs

**Their words:**
[pasted: the Phase 5 restart prompt, about 20 lines: read HANDOFF and REVIEW Phase 5; write the README for a grader (install line with charvoa/bloomandwild-hackathon, what it writes incl. Phase 4 flags and comment fields, hooks, --new, limits, teammates, dependencies, config used), marketplace description in the same words, final STATUS with a summary and run ids, a VIDEO.md shot list, then tests, ./check, plugin validate and one 1/1 run of all scenarios; commit after each green step; ask before behaviour changes, test expectation changes or pushing]

**What I did:**
- I read the handoff and the review plan, then checked the CLI flags, line comment fields, hooks.json, store, state, guard and conditions code before writing.
- I confirmed `claude plugin install <name> --marketplace <source> --scope local` adds the marketplace and installs in one step (throwaway config dir and a local clone; deleted afterwards). The install from GitHub can only be checked after a push.
- I rewrote README.md: one-step install, what it does including Phase 4 (content guards, task rules, two extensions), a field table for the trailing comment, hooks table, teammates, limits, how it was tested and built. I fixed three claims the Phase 1 decisions had made wrong: the person's own lines are never refused; they are never proposed for a move; Node missing gives a one-time notice.
- I re-ran eval/perf.mjs (all hooks under their bars) and used the fresh numbers.
- A helper agent checked every README claim against the code without changing anything. It reported 10 overstatements (for example, no "closest script name" guess exists in the code, and a deleted unmerged branch also retires a rule). I confirmed the main ones in the code and reworded all of them.
- I set the marketplace and plugin descriptions, added a STATUS summary with run ids and wrote docs/VIDEO.md as a shot list for the person's own recording.
- Checks: node --test 276/276; final smoke run 26/26 (20261205T075017); ./check All good; plugin validate passed. Three local commits, nothing pushed.

**Files changed:** README.md, .claude-plugin/marketplace.json, solution/.claude-plugin/plugin.json, docs/STATUS.md, docs/VIDEO.md, .agent/HANDOFF.md (local)

**Where it stands:** Phase 5 docs done and committed. Waiting for them on one behaviour question (their own lines become guarded once the plugin edits them), the video, and whether to push.
