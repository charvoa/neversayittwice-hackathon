### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because a hand edit to the YAML is overwritten on the next build and fails the test that checks the YAML matches the CSV source. (Claude, from a build step, 2026-12-09, changing a button label in the locale files, at commit d4532aa; applies to the whole project) <!-- m:5d64d3 -->
