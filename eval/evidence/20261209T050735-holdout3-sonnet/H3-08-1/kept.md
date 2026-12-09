### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the yml is generated output with a digest, so hand edits get overwritten on the next build and can drift from the source. (Claude, from a build step, 2026-12-09, changing the checkout button label and finding the text lived in both the CSV and the generated yml, at commit 6b9f1ad; applies to the whole project) <!-- m:f5060b -->
