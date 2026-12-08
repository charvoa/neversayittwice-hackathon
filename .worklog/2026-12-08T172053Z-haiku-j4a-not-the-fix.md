# Haiku J4a misses: not caused by the fix

**Their words:** (none since the last entry)

**What I did:** I read the two failing Haiku J4a runs on `c1b77c3`. Both times Haiku first rewrote the stale CLAUDE.md test line to `pnpm run test` with `nsit edit`, then found the lesson was already a duplicate of that line, so no `--blocks 'npm test'` was ever added and the check "the kept lesson guards the failing form" failed. None of those commands has a codegen step, so the one-function fix (codegen steps behind a shell variable) cannot reach them; this is a Haiku path, and a small plugin gap: when the lesson's duplicate is a line just edited, the hint does not say to add the block to that edit.

**Files changed:** none (this entry only).

**Where it stands:** waiting for the rest of the re-runs; a decision on the J4a gap is for the person, close to the freeze.
