### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Use tabs for indentation, never spaces, because the shared editor config expects tabs. (user, 2026-12-07, user stated the project-wide indentation convention; applies to the whole project)" → m:231470. Why: Earlier wording was wrongly read as blocking imports of a package named spaces
- 2026-12-07: ended in CLAUDE.md: "Indent with tabs rather than spaces, because the shared editor config expects tabs. (user, 2026-12-07, user stated the project-wide indentation convention; applies to the whole project)". Why: Line carried a wrong import guard on a package named spaces; re-adding without it
- 2026-12-07: replaced in CLAUDE.md: "Indent with tabs rather than spaces, because the shared editor config expects tabs. (user, 2026-12-07, user stated the project-wide indentation convention; applies to the whole project)" → m:dd3acd. Why: Mentioning the word spaces made the tool add a false import guard

### CLAUDE.md

- Indent all code with tab characters, because the shared editor config expects tabs. (user, 2026-12-07, user stated the project-wide indentation convention; applies to the whole project) <!-- m:dd3acd -->
