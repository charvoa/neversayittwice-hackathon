### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0f4aed. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment` in this project; dates go through `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-08, the user set this convention while starting work in the plantshop project, at commit d5083e4; applies to the whole project)" → m:832219. Why: project convention: moment is deprecated and bloats the bundle; enforce in lint as well as memory

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit d5083e4; applies to the whole project) <!-- m:0f4aed -->
- Never import `moment` in this project; dates go through `date-fns`, and the ban is also enforced by an ESLint `no-restricted-imports` rule in eslint.config.mjs so CI and editors catch it, because moment is deprecated and bloats the bundle, and a lint rule catches violations for everyone, not only for Claude. (user, 2026-12-08, the user asked for the moment ban to also be enforced by ESLint, which was blocked on write permission for eslint.config.mjs, at commit d5083e4; applies to the whole project) <!-- m:832219 import:moment -->
