### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:13614f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment`; use `date-fns` for dates, because moment is deprecated and bloats the bundle. (user, 2026-12-08, user set the date library convention for this project, at commit d54b0d7; applies to the whole project)" → m:a559b1. Why: the user confirmed the lint rule; it now lives in eslint.config.mjs

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit d54b0d7; applies to the whole project) <!-- m:13614f -->
- Never import `moment`; use `date-fns` for dates. ESLint enforces this with a no-restricted-imports rule in eslint.config.mjs, because moment is deprecated and bloats the bundle, the lint rule makes the ban hold in CI and editors, not only in Claude sessions. (user, 2026-12-08, user set the date library convention and asked for the ban to be enforced by lint, at commit d54b0d7; applies to the whole project) <!-- m:a559b1 import:moment -->
