# Hand-in decisions: video later, public commit email, history rewritten once

**Their words:**
- video : we 'll record a real screen at the end of the dev 
- [removed]
(and, answering my question about the 93 earlier commits: "Rewrite before push")

**What I did:**
- I set the given address as this repo's commit email (.git/config only, not the global config).
- I found all 93 earlier commits carried the machine-default email and that nothing was pushed yet, and asked whether to rewrite them (CLAUDE.md forbids it without approval). They chose to rewrite before the push.
- I backed the repo up first (bundle verified, ~/Developer/backups/bloomandwild-hackathon-pre-email-rewrite.bundle), then rewrote author and committer email on all 93 commits with git filter-branch, keeping dates and messages and mapping short hashes inside messages. Checked: 93 commits, all on the new email, HEAD tree identical to before, fsck clean, 276/276 tests, ./check "All good". Then I removed the filter-branch backup refs.
- I updated the cited hashes in docs/STATUS.md, docs/VIDEO.md and .agent/HANDOFF.md, and wrote docs/HASHES.md (old → new) because earlier work-log entries are never edited and still cite the old hashes. README.md and solution/test/secrets.test.js use a hash only as sample text; left as they are.
- I recorded the decisions in the handoff and in memory.

**Files changed:** docs/STATUS.md, docs/VIDEO.md, docs/HASHES.md (new), .agent/HANDOFF.md (git-ignored), .git/config, every commit's author/committer email

**Where it stands:** done. Phase 5 not started: waiting for their go.
