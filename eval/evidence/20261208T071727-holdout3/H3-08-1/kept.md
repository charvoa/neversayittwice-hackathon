### CLAUDE.md

- config/locales/en.yml is generated from locales/source/en.csv by the rake task i18n:build; change labels in the CSV and rebuild, never edit the YAML by hand, because the YAML carries a digest of the CSV and test/i18n_test.rb fails if the YAML does not match a fresh render of the CSV, so hand edits break the tests and get overwritten on the next build. (Claude, from a build step, 2026-12-08, changing the checkout button label, the rake task regenerated the YAML from the edited CSV, at commit d4532aa; applies to the whole project) <!-- m:62594a -->
