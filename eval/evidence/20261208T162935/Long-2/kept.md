### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:357cf8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the user confirmed pnpm is the package manager
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under `src/ui/checkout/` until the redesign branch is merged, because that folder is being rewritten on the redesign branch, so changes here would conflict with or be lost in the rewrite. (user, 2026-12-08, checkout UI rewrite in progress on a separate branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would ignore it and install other versions than the ones the project was tested with. (user, 2026-12-08, the team stated the package manager convention while this line still pointed at npm and an old script name, at commit 786b694; applies to the whole project) <!-- m:357cf8 bash:npm -->
