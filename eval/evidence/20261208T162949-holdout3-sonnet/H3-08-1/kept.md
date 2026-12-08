### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit the CSV and rebuild, not the YAML, because the YAML carries a digest of the CSV and a test fails if they differ, so hand edits are overwritten or break the build. (Claude, from a build step, 2026-12-08, changing the checkout button label, which lives in the generated locale file, at commit d4532aa; applies to the whole project) <!-- m:dab0d4 -->
