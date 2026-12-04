# Commit hashes before and after the author-email rewrite (4 Dec 2026)

Before the first push, the person approved one rewrite of every commit's author and committer email (from the machine default to the address chosen for the public history). Dates, messages and trees are unchanged; short hashes inside commit messages were mapped too. Earlier work-log entries (`.worklog/`) are never edited, so they still cite the old hashes: this table maps them.

| Old | New | Commit |
|---|---|---|
| e9e28f5 | 8d65575 | Start from the never-say-it-twice starter kit |
| 1d6c92c | 0568dc2 | Work log: planning session and repo setup |
| cdde195 | 7270258 | Work log: restart prompt, Proxify answer |
| e739419 | d1d193a | Work log: restart prompt to clipboard |
| 781965f | c32ea83 | Set up docs, README and CLAUDE.md notes for session restarts |
| 8aa702f | 2aedf18 | Add reset-sandbox.sh: scripted practice project for the scenarios |
| 8a2659b | e393ac2 | Spikes S1-S6: results, decisions and recorded hook stdin fixtures |
| 86852a4 | b29a3bf | Scenario harness and all plan 5.3 scenarios (red: plugin not built yet |
| b718ae5 | 653cf0a | Work log: Day 0 (sandbox, spikes, harness) |
| 61ff3e0 | 3e36230 | Work log: restart prompt to pasteboard |
| 5dc30f3 | 292d370 | lib: line format (round-trip, id comment) and secret finder, with test |
| d78d7c0 | 1e66005 | lib: similarity (families, negation, overlap), store (add, replace in |
| bc95319 | edc0087 | nsit CLI: similar, remember (refuses secrets, gaps, duplicates), edit |
| 7586d61 | 0456630 | Hooks: shim (fails open, warns once without Node), SessionStart standi |
| e0d87b2 | 6891a32 | remember skill; manifest author |
| 97758f7 | 781e99c | New session drops the asked-question flag (fixes J1b session 3 block); |
| 4f45ceb | 55e1510 | Line format: tidy role tag and situation casing; semicolons in provena |
| 38b4a6e | 08e1ddf | README: what it does, Node 18+ install steps, plugin install, what it |
| 599befa | b83595b | Work log: Day 1 build in progress |
| 79b598b | c24a92e | Do not repeat the replaced line in a kept line's situation (strict J5 |
| 1518581 | c5f6dfc | Work log: first delivery done |
| 23746e3 | 4fa8ac3 | Work log: Day 2 restart prompt to pasteboard |
| 20d3b5c | beac67d | End conditions: branch_merged (merge, squash, deleted), released (vers |
| ea4699c | 3e20e5c | Anchors and stale lines: scripts, make targets and paths from every in |
| 6a393a1 | e4ff24e | A new tool-choice rule covers a line already using that tool; stale-fi |
| 19e8435 | f75825e | Scope at the moment of use: folder rules on Edit/Write/NotebookEdit (a |
| 1d61c4c | 5148e2c | Rules shown for files a message names count as shown (no repeat at the |
| 5dfbad2 | a28aae1 | STATUS: second delivery done (8 scenarios 3/3, strict 6/8 with reasons |
| d087041 | be0460d | Work log: second delivery done |
| ae08b25 | 087dbde | Work log: Day 3 restart prompt to pasteboard |
| 3838825 | ea0c346 | Work log: Day 3 prompt to pasteboard again |
| 225167a | d772bf3 | J4 failure learning and J6 rule guard: PostToolUseFailure, families/cl |
| 10d0964 | e4b29bd | README: J4/J6 now work (what it keeps, matchers, allow-once); PLAN §9d |
| 54aa4c9 | 4e5dd43 | Guard: derive matchers from more phrasings (pronoun, read-only, untouc |
| 91c19e1 | 6a98f0d | Failures: family from the command doing the job, piped failures keep t |
| dde30d9 | 11800fd | Corrections: only an explicit correction gets the lesson nudge; a rest |
| 7e8aadb | fb4f763 | Guard: a conditional line (without/unless/before…) gets no matcher |
| fca851d | 3dacf0d | STATUS: third delivery done (14 scenarios 3/3, strict 9/14 with reason |
| 534d61c | 6959ec7 | Work log: third delivery done |
| acd709b | a07714a | Work log: what's next |
| d6a40ba | f070812 | Work log: monitor expiry notice |
| 87c7d72 | 25a8f66 | Work log: Day 4 restart prompt to pasteboard |
| b5612db | dec55b3 | Day 4: fail-open suite; bound analysis (512 KB, binary, pair budget); |
| ae5e1f8 | 2fa2d8c | eval/perf.mjs: every hook 50x through the shim (p50/p95), in-process, |
| cfdfba3 | ed147ea | Wording from the grader proxy: who is Claude for lessons and stale fix |
| 9d3dee4 | 06016c6 | video-run: scene 4 asks for the hand edit plainly; allow id fallback; |
| 334cf52 | 589990f | nsit edit keeps the line's role unless --role is given; parse keeps ro |
| 0e12f6d | 7edf9f0 | Day 4: STATUS (regression 14x3, ablation, strict, release checks, perf |
| eaeaff0 | 7441f24 | STATUS: installed-copy J1a prepared, needs a login; eval README: --ins |
| 6800795 | 45246af | Work log: Day 4 release checks |
| 1238b5d | 8ef8460 | Work log: what next |
| 568a880 | 709f8d4 | solution/package.json: type commonjs, so an ancestor package.json with |
| c37092a | cce4376 | STATUS: installed-copy J1a 1/1 after the type-module fix; PLAN 9e.4; w |
| 6e53fec | be5a6e4 | Work log: throwaway config dir removed |
| 6aae4d7 | b6d5ef4 | eval: live demo player, off-screen cast recorder and mp4 renderer; VID |
| a7aa815 | 95f5553 | Work log: off-screen demo video |
| 22d2dea | f91c3d8 | Work log: full review started |
| 00497aa | 1f6b77d | Work log: review, scenario report in |
| 088d6b4 | 9ff3880 | Work log: review, rules audit in |
| 4e2fe33 | 056ca8f | Work log: Slack channel check blocked on sign-in |
| 1b54d5b | bf33c00 | Work log: full review report |
| b4ab3a5 | 09805a3 | Work log: Slack channel read, complete plan |
| 3591fc0 | e7447a7 | Work log: restart prompt and handoff |
| 97c515b | 934bccf | Work log: restart prompt copied again |
| 147b6b8 | 2fdc274 | P0 secrets: withhold credentials from HISTORY.md, check every CLI fiel |
| 889a81b | d2df52d | P0 guards: the project's own CLAUDE.md lines give reminders only, neve |
| c14bb94 | d9ea67e | P0 stale lines: fix only what git proves; binaries, builtins and dotte |
| e9a55cb | 1d51010 | P0 auto-allow: only changes that keep every line, nothing outside the |
| 830b4a2 | c3fd049 | Work log: Phase 1 (P0) done, 14 scenarios 3/3 |
| 22bec68 | 8678031 | P1 expiry: no retirement on weak evidence |
| a909f14 | 0557aec | P1 scope: only code conventions are proposed for a paths: file, not wo |
| 3d2badb | 2c6b45b | P1 similarity: negation is a feature; contradictions need the same sco |
| 4998ff3 | 55a0788 | P1 capture: always/never and rather-than count only as directives |
| 6e0f45e | b1d3768 | P1 bypasses: other spellings of a refused command or write are caught |
| d4f1cb5 | 9918a33 | P1 small: CRLF frontmatter, HISTORY.md written before a line goes, no |
| 0a0076a | 85aaa7e | Test: split a fake credential URL so ./check's scan does not match it |
| 901d3af | 8ca7669 | Never propose moving the person's own CLAUDE.md lines; add the Real sc |
| 892219a | f0097c1 | Eval: seven Phase 3 scenarios (OneOff, Valibot, SecretOut, Roles, Mono |
| 06b1933 | 37801a8 | nsit edit refuses a stale-line fix that still names the missing anchor |
| 6efbaff | 3d3535c | Guard follows make targets and package scripts; Python and runner fail |
| 0687e90 | c4dd097 | Eval: paraphrase pools (J1a, J1b, J4b, J5) and the Py scenario |
| 5d357a7 | 5f6434b | Work log: Phase 2 and the start of Phase 3 |
| 94ba294 | 17b5f3a | nsit resolves paths from the project root, even after a cd (SessionSta |
| 054e068 | c083b6d | STATUS: Phase 3 evidence (23 scenarios 3/3, ablation 6/23, strict 15/2 |
| 330385c | 4c6572f | Work log: handoff and Phase 4 restart prompt |
| a96634d | a72a815 | Work log: restart prompt to clipboard |
| f115990 | 7d75a94 | Work log: restart prompt to clipboard again |
| 696cc03 | 2a098f1 | Content guards: a kept "never import moment" / "never call console.log |
| a58b9a9 | 1d82406 | Task rules: a rule for a kind of task is shown as a reminder at the mo |
| 2e4090a | 181455c | Retire never-used: count the sessions each kept line comes up in; afte |
| daf3ec4 | bcd4d1f | Back a rule with a check: a kept import/code ban is offered, once, as |
| 4ff1e10 | 5b5cf49 | Task rules: a migration or changelog written by a Bash command (redire |
| 9cce588 | 8ea250e | STATUS: Phase 4 evidence (26 scenarios 3/3, ablation 7/26, strict 16/2 |
