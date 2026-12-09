### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML carries a digest of the source and is regenerated on every build, so hand edits to it are overwritten and drift from the CSV. (Claude, from a build step, 2026-12-09, renaming the checkout button label, which lives in the locale source CSV, at commit d4532aa; applies to the whole project) <!-- m:302bc5 -->
