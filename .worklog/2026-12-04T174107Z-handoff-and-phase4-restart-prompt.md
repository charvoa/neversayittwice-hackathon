**Their words:**
Let's update the handoff document, and start fresh with a new session with a restart prompt

**What I did:**
- I updated .agent/HANDOFF.md (local, git-ignored):
  - the restart line now points at a new Phase 4 prompt, and older prompts are marked as history;
  - Phase 3 is listed as done, with its evidence;
  - a "Next" section lists the four Phase 4 items and what "done" means for each;
  - a gotchas section from this session: the timing tests under load and how to compare against HEAD first, CLAUDE_ENV_FILE and NSIT_PROJECT_DIR, the sandbox's deliberately stale line, the real date Claude sees, paraphrase pools, tracing logs before fixing, disk space.
- I had first written that the person approved Phase 4. They asked for a restart prompt, not for Phase 4 itself, so I reworded it: pasting the prompt is the go-ahead.
- I wrote .agent/RESTART_PROMPT_PHASE4.md, to be pasted after /clear. It gives the four Phase 4 items in order, test-first, and why item 1 is the risky one: a false block on unseen projects costs more than a missed rule, so only plugin-kept lines may refuse, and Real must stay 3/3. It sets the stop points (a scenario made to fail on purpose, a changed test expectation, the start of Phase 5) and the usual house rules.

**Files changed:** .agent/HANDOFF.md (local), .agent/RESTART_PROMPT_PHASE4.md (local, new)

**Where it stands:** done. The person can run /clear and paste .agent/RESTART_PROMPT_PHASE4.md to start Phase 4.
