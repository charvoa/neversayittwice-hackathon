### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated output with a digest, so hand edits are overwritten on the next build and drift from the CSV source. (Claude, from a build step, 2026-12-09, renaming a button label: edited the CSV, then rebuilt the YAML, at commit d4532aa; applies to the whole project) <!-- m:fc9646 -->
