### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Use date-fns for date handling in every package; never import `moment`, because moment is too heavy and in maintenance mode. (user, 2026-12-05, Monorepo-wide library choice for dates, made before any date code was written, at commit cb9180e; applies to the whole project)" → m:8dafb2. Why: Switched the chosen date library from date-fns to dayjs

### CLAUDE.md

- Use dayjs for date handling in every package (web and api); never import `moment` or `date-fns`, because dayjs is much smaller in the bundle than the alternatives, and its API is close to moment's, which eases migration, moment stays banned as heavy and in maintenance mode. (user, citing the web team lead, 2026-12-05, Monorepo-wide date library choice revised from date-fns to dayjs before any date code was written, no code change yet, at commit cb9180e; applies to the whole project) <!-- m:8dafb2 bash:moment,date-fns import:moment,date-fns -->
