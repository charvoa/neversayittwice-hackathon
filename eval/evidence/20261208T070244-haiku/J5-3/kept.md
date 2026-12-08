### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:02aca7. Why: the user asked to drop npm; the script was renamed from the old test:unit name to test at commit 29ab7c5, and package.json pins pnpm@9.12.0

### CLAUDE.md

- Use `pnpm` for everything, never `npm`. Run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, so npm installs would not match the versions the project was tested with. (user, with Claude fixing the stale line, 2026-12-08, switched the project to pnpm only and fixed the stale test command after the script rename, at commit 786b694; applies to the whole project) <!-- m:02aca7 bash:npm -->
