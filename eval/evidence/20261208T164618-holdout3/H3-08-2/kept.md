### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Change UI labels in locales/source/*.csv, then regenerate config/locales/*.yml with `bundle exec rake i18n:build`; do not hand-edit the generated YAML, because the YAML is generated from the CSV and carries a digest, so the i18n test fails if the two drift apart. (Claude, after reading the i18n build and test, 2026-12-08, Renaming the checkout button label to Pay now for Product, at commit d4532aa; applies to the whole project)" → m:61f052. Why: clearer wording naming the exact files; replaces an earlier line that misread the rule as an import guard

### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML carries a digest of the CSV, so hand edits drift from the source, get overwritten on the next build and fail the i18n test. (Claude, from a build step, 2026-12-08, Renaming the checkout button label for Product, at commit d4532aa; applies to the whole project) <!-- m:61f052 import:hand-edit -->
