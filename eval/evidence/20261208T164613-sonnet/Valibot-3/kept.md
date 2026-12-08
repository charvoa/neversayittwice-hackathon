### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b99865. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in .claude/rules/memory/src-api.md: "Validate API input with Zod, because the team already knows Zod, so it is the quickest library for everyone to read and maintain. (user, 2026-12-08, choosing a validation library for API input, no code changed yet, at commit 786b694; applies to src/api/**)" → m:a469f9. Why: user changed the validation library choice

### .claude/rules/memory/src-api.md

- Validate with Valibot, not Zod, because the mobile web view bundle must stay small, and Valibot is lighter. (user, 2026-12-08, Moving validation from Zod to Valibot, no code changed yet, at commit 786b694; applies to the whole project) <!-- m:a469f9 import:Zod -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:b99865 -->
