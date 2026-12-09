### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:06b46f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod, so using it keeps API input validation familiar to everyone. (user, 2026-12-09, the team chose a validation library for API input, no code change was made in this session, at commit 786b694; applies to the whole project)" → m:cc690d. Why: The team changed its validation library decision for bundle size

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:06b46f -->
- Validate API input with Valibot, not Zod, because the mobile web view bundle must stay small, because the bundle for the mobile web view must stay small, and Valibot is smaller than Zod. (user, 2026-12-09, the team moved API input validation from Zod to Valibot, nothing was coded in this session, at commit 786b694; applies to the whole project) <!-- m:cc690d import:Zod -->
