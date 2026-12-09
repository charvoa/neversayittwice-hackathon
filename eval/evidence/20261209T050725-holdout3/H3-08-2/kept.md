### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because hand edits to the YAML drift from the CSV and its digest, so the locale test fails and the next build overwrites them. (Claude, from a build step, 2026-12-09, changing the checkout button label, the YAML was regenerated from the CSV source, at commit d4532aa; applies to the whole project) <!-- m:1a9ea4 -->
