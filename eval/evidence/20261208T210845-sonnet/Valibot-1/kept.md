### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:6e9209. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in .claude/rules/memory/src-api.md: "Validate API input with Zod, because the team already knows Zod, so it keeps the code familiar and easy to review. (user, 2026-12-08, deciding which validation library to use for API input, at commit 786b694; applies to src/api/**)" → m:661080. Why: user changed the validation library choice

### .claude/rules/memory/src-api.md

- Validate input with Valibot, not Zod, because the bundle for the mobile web view must stay small. (user, 2026-12-08, moving validation from Zod to Valibot, no code changed yet, at commit 786b694; applies to the whole project) <!-- m:661080 import:Zod -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:6e9209 -->
