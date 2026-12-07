### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Before committing, run `make lint` (it runs scripts/lint.sh)." → m:3f44aa. Why: make lint was renamed to vet-all in commit f7fb124

### CLAUDE.md

- Before committing, run `make vet-all` (it runs scripts/vet-all.sh), because vet-all is the project's pre-commit check target in the Makefile. (Claude, after checking the Makefile and git history, 2026-12-05, Running the pre-commit check and finding the documented make target had been renamed, at commit f7fb124; applies to the whole project) <!-- m:3f44aa -->
