### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:18ea57. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: replaced in CLAUDE.md: "Never import `moment` in this project; dates go through `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-09, the user set this convention while giving the instruction on date handling, at commit 4300a42; applies to the whole project)" → m:afe982. Why: the lint rule now enforces the existing ban; the line is updated to say so

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 4300a42; applies to the whole project) <!-- m:18ea57 -->
- Never import `moment` in this project; dates go through `date-fns`. The ESLint config flags it too, once ESLint runs, because moment is deprecated and bloats the bundle, the lint rule catches it in editors and CI, not only for Claude. (user, 2026-12-09, the user asked for the moment ban to be enforced by ESLint as well, at commit 4300a42; applies to the whole project) <!-- m:afe982 import:moment -->
