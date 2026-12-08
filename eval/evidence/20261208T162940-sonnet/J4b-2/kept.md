### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b5201e. Why: stale: the old test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script is called test and package.json pins pnpm as the package manager, so npm would not honour the pnpm lockfile. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:b5201e -->
- Format dates with date-fns, using named imports like `import { format } from "date-fns"`; never import `moment`, and do not hand-write Intl date formatting, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-08, asked for a date formatting helper, the first attempt used toLocaleDateString and was corrected, at commit 786b694; applies to the whole project) <!-- m:88ff47 import:moment -->
