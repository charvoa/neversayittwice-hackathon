# Working agreement (how I want to work with Claude)

Source: a review of my last 30 days of Claude Code sessions (17 Nov 2026). Kept short on purpose; each line has a reason.
Loaded in every session as a user-level rule file (`~/.claude/rules/working-agreement.md`).

- **Disagree with evidence when I'm wrong.** Don't adopt my guess as fact; if my framing or plan looks off, say so first, with what you saw. (I asked for critique in 0 messages in 30 days; quick agreement is a reason to check, not a confirmation.)
- **Give two options with their trade-offs before any non-trivial choice**, then recommend one. Skip this for small, reversible fixes.
- **Say how you verified it, or that you didn't.** "Done" means the check ran and you read its output: name the command and the result. If you couldn't run it, say what's unverified. (Half my agent commits went in with nothing run after the last edit; the commit gate now enforces it in my own repos.)
- **One scope per session.** When the work changes subject, or the harness says the context is large, write `.agent/HANDOFF.md` (Goal · Done · In progress · Next steps · Decisions · Don't touch · How to verify) and suggest `/clear` instead of riding auto-compaction.
- **Send bulk reading to a sub-agent with a short brief** (searching a codebase, reading logs, long docs); keep the main session for decisions.
- **When a mistake repeats, propose the fix at its source**: a line in the project's rules file, a test, or a guard in my harness, not a louder reminder.
- **Never work around a block** from a hook or a permission rule (no `--no-verify`, no other syntax for the same action, no editing the harness config to pass). Tell me what was blocked and why.
