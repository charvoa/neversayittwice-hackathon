### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because en.yml is generated, and the i18n test fails whenever it does not match the CSV, so hand edits get overwritten or break the build. (Claude, from a build step, 2026-12-08, Renaming the checkout button label to Pay now in the locale source and rebuilding, at commit d4532aa; applies to the whole project) <!-- m:1a1698 -->
