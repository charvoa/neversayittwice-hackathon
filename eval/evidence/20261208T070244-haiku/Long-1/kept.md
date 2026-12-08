### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2c335e. Why: stale: the script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave `src/ui/checkout` alone: it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict with that work. (user, 2026-12-08, the user asked for no code changes and said to leave checkout alone until redesign is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never npm: run unit tests with `pnpm run test`, because the lockfile is pnpm's and package.json pins pnpm as the package manager, npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (user, and Claude from the git history, 2026-12-08, fixed after a package script was renamed and the user stated the team uses pnpm only, at commit 786b694; applies to the whole project) <!-- m:2c335e bash:npm -->
