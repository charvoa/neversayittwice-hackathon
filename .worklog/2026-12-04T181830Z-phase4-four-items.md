# Phase 4: the four completeness items built, full scenario pass started

**Their words:**
[pasted: the Phase 4 restart prompt, about 20 lines: read .agent/HANDOFF.md and the complete plan in .agent/REVIEW.md; do Phase 4 test-first in order (content guards on Edit/Write/MultiEdit text, task-scoped rules, retire never-used, back a rule with a check); only plugin-kept lines may refuse, the person's own lines only remind, removed/comment/string text must not trip it; keep Real at 3/3; items 3 and 4 are proposals, never silent changes; per item a failing test, the fix, node --test solution/test, a local commit; scenarios at least for items 1 and 2; then all scenarios once, 3/3, ablation and strict, update docs/STATUS.md; trace step logs before changing anything and say whether a failure was a check bug or a plugin bug; ask before making a scenario fail on purpose, before changing an existing test's expectation, and before Phase 5; usual rules; freeze Tue 8 Dec 20:00 CET]

**What I did:**
- I read the handoff and the plan, ran the suite at HEAD (239/239), then built the four items test-first, one local commit each:
  - 696cc03 content guards (lib/content.js): imports and calls in the code an edit adds (JS/TS, Python, package.json deps); comments, strings, docs, removed or already-present text never trip it; kept lines use the ladder, own lines only remind; `--blocks-import` / `--blocks-code`. To avoid changing four existing tests' expectations, I kept the old shape of derive()/guardOf() and added deriveContent(). I trimmed my standing-text addition to stay under the existing 2500-char test budget. Scenario Content 1/1 with a real plugin refusal.
  - a58b9a9 task rules (lib/tasks.js): migration / release / commit, plus `--task`, `--when`, `--when-path`; reminders only, once per session and agent. Scenario Task failed its first run on a real plugin gap ("every database migration gets…" not recognised); I fixed it test-first and it passed 1/1. An audit of real CLAUDE.md files found one false task line (a description); I tightened the weak cues test-first.
  - 2e4090a retire never-used (lib/usage.js): uses counted per session, proposal after 5 idle sessions, once, through `nsit forget`; never own lines, lines with an end, or prose. The tests caught a bug of mine (the session baseline counted as a use) and one test bug of mine (it matched a stale-anchor message), both fixed before the commit. No scenario (needs 6+ sessions).
  - daf3ec4 back a rule with a check (lib/backing.js): ESLint, Biome, Ruff snippets, offered once, added only if the person agrees; the plugin writes nothing. Scenario Backing 1/1.
- I benched PreToolUse in-process: 60 kept lines, median 1.7 ms (was 0.4 ms).
- I started the 1/1 pass of all 26 scenarios in the background.

**Files changed:** solution/lib/{content,tasks,usage,backing}.js (new), solution/lib/{guard,lines,cli,text,moment}.js, solution/lib/events/{preToolUse,postToolUse,sessionStart,userPromptSubmit}.js, solution/skills/remember/SKILL.md, solution/test/{content,tasks,usage,backing}-p4.test.js (new), eval/lib.mjs, eval/scenarios/p4-{content,task,backing}.mjs (new).

**Where it stands:** not finished. The four items are committed (276/276 tests). The 1/1 pass of all 26 scenarios is running; next come 3/3, ablation, strict and docs/STATUS.md.
