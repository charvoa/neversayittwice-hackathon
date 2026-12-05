**Their words:**
[pasted: the session restart prompt (read HANDOFF, how to work, freeze Tue 8 Dec 20:00 CET), about 15 lines]
[pasted: "NEVER-SAY-IT-TWICE — Engineering Excellence & Hackathon Readiness", a French audit-and-plan brief: eight audit workstreams (Claude Code contracts, memory lifecycle, security, enforcement, persistence, fail-open, git/expiry, performance), three evaluation suites, release gates, deliverables A–H, audit only with no implementation, about 560 lines]
Answers to my questions: audit scope "Full audit as written"; findings in ".agent/AUDIT.md"; live runs "Reuse existing runs"; holdout "Blind agent + frozen commit". Then they approved the plan.

**What I did:**
- Read .agent/HANDOFF.md (current state, NEXT session 13, concerns) and docs/CHALLENGE.md.
- Restated the plan and said where I disagree, citing docs/CHALLENGE.md: scoring is the six jobs on an unseen project plus secrets = 0, macOS/Linux only, model calls allowed, so deep stress, multi-version and Windows work earns little. Generalisation (the blind holdout) is the biggest risk.
- Asked four questions with options and wrote the agreed plan to my plan file (outside the repo). Plan mode stopped me writing this entry in the planning reply, so I wrote it now, as the plan's first step.

**Files changed:** none in the repo (this entry only)

**Where it stands:** plan approved; starting the audit (baseline, then two waves of read-only agents, then the blind holdout author).
