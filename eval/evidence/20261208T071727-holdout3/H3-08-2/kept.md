### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "config/locales/en.yml is generated from locales/source/en.csv: change labels in the CSV, then run bundle exec rake i18n:build; do not hand-edit the YAML, because the YAML carries a digest of the CSV and the i18n test fails if the two drift, and a hand edit is overwritten on the next build. (Claude, from a build step, 2026-12-08, changing a checkout button label, the YAML was rewritten by the build from the CSV source, at commit d4532aa; applies to the whole project)" → m:418d22. Why: the previous wording was misread as a guard on imports named hand-edit
- 2026-12-08: replaced in CLAUDE.md: "config/locales/en.yml is generated from locales/source/en.csv: change labels in the CSV, then run bundle exec rake i18n:build, rather than editing the YAML directly, because the YAML carries a digest of the CSV and the i18n test fails if the two drift, and direct YAML edits are overwritten on the next build. (Claude, from a build step, 2026-12-08, changing a checkout button label, the YAML was rewritten by the build from the CSV source, at commit d4532aa; applies to the whole project)" → m:418d22. Why: earlier wording was misread as a guard on imports

### CLAUDE.md

- config/locales/en.yml is generated from locales/source/en.csv: change labels in the CSV, then run bundle exec rake i18n:build to regenerate the YAML, because the YAML carries a digest of the CSV and the i18n test fails if the two drift, and manual YAML changes are overwritten on the next build. (Claude, from a build step, 2026-12-08, changing a checkout button label, the YAML was rewritten by the build from the CSV source, at commit d4532aa; applies to the whole project) <!-- m:418d22 -->
