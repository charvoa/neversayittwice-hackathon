### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:eb7905. Why: stale: the old script name was renamed to test at commit 29ab7c5; user confirmed pnpm, never npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave `src/ui/checkout` alone: make no edits there until the redesign branch is merged, because that folder is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user gave a heads-up before any coding, while the checkout UI is being redesigned, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm, never npm, because the lockfile is the pnpm one and npm does not read it, so npm would install different versions than the project was tested with. (user, 2026-12-08, user stated pnpm-only, the line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:eb7905 bash:npm -->
