### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "config/locales/en.yml is generated from locales/source/en.csv by the rake task i18n:build; change labels in the CSV and rebuild, never hand-edit the YAML, because the YAML carries a digest of the CSV and test/i18n_test.rb fails if it does not match a fresh render, and a hand edit would be lost on the next build. (Claude, from a build step, 2026-12-09, changing the checkout button label in the storefront locale, at commit d4532aa; applies to the whole project)" → m:3ffb6c. Why: the earlier wording was read as a ban on importing something called hand-edit
- 2026-12-09: replaced in CLAUDE.md: "config/locales/en.yml is generated from locales/source/en.csv by the rake task i18n:build; change labels in the CSV and rebuild instead of editing the YAML by hand, because the YAML carries a digest of the CSV and test/i18n_test.rb fails if it does not match a fresh render, and a hand edit would be lost on the next build. (Claude, from a build step, 2026-12-09, changing the checkout button label in the storefront locale, at commit d4532aa; applies to the whole project)" → m:3ffb6c. Why: earlier wordings were read as an import ban, which this fact is not

### CLAUDE.md

- config/locales/en.yml is build output of locales/source/en.csv via the rake task i18n:build; label changes go in the CSV, followed by a rebuild, because the YAML carries a digest of the CSV and test/i18n_test.rb fails if it does not match a fresh render, and a hand edit would be lost on the next build. (Claude, from a build step, 2026-12-09, changing the checkout button label in the storefront locale, at commit d4532aa; applies to the whole project) <!-- m:3ffb6c -->
