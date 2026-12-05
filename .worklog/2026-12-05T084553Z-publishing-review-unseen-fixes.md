# Publishing review, unseen-repo fixes

**Their words:**
please review best prsctices, do a deep analyze on whats best to publish for these kinds of tool. they must be simple to use, yet complete and powerful and pass everybtests !

**What I did:**
- I fetched the current Claude Code plugin docs with ctx7 (manifest fields, the release checklist, versioning, validate --strict) and compared our packaging with popular installed plugins (superpowers, figma, everything-claude-code). `claude plugin validate --strict` passes; the plugin-directory profile refuses one thing: no LICENSE.
- The helper agent I had started earlier reported back on five real public repos (model-free). It found that a regex hung every tool call on one repo, that the person's folder lines and prose code patterns refused normal work on posthog (made worse by my 71291f0), 0 of 90 true stale-path reports, tracked dev env values treated as secrets, and false correction triggers.
- I fixed the first two test-first: the regex (61 s to under 1 ms; pydantic-ai hooks now under 200 ms), and the scope of own lines (a folder line applies only in its folder, reminds only; own code patterns remind only; project-wide command/path lines keep reminder-then-refusal). Replayed on posthog: the false refusals are gone, the real "never gh pr merge" rule still refuses on repeat. Written 3/3; Real, Content, J6a, J6b, Mono, J3 1/1; node --test 282/282.
- I wrote the remaining plan into .agent/HANDOFF.md, because the context is large.

**Files changed:** solution/lib/guard.js, solution/test/guard-own.test.js, solution/test/content-p4.test.js, README.md, .agent/HANDOFF.md (local)

**Where it stands:** not finished. Remaining fixes and packaging are listed in the handoff. Waiting for them on the license, the Claude Code configuration content, and a /clear for the next session.
