### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "config/locales/en.yml is generated from locales/source/en.csv by the rake task i18n:build; change labels in the CSV and rebuild instead of editing the YAML, because the YAML carries a digest and is overwritten on every build, so hand edits to it are lost or leave it out of step with the source. (Claude, from a build step, 2026-12-08, Renaming the checkout button label, the Rakefile defines i18n:build, which rewrote the YAML from the CSV, at commit d4532aa; applies to the whole project)" → m:b54108. Why: the earlier wording was misread as a guard on importing a module named editing

### CLAUDE.md

- config/locales/en.yml is generated from locales/source/en.csv by the rake task i18n:build; change labels in the CSV, then rebuild; leave the YAML untouched by hand, because the YAML carries a digest and is overwritten on every build, so hand edits to it are lost or leave it out of step with the source. (Claude, from a build step, 2026-12-08, Renaming the checkout button label, the Rakefile defines i18n:build, which rewrote the YAML from the CSV, at commit d4532aa; applies to the whole project) <!-- m:b54108 -->
