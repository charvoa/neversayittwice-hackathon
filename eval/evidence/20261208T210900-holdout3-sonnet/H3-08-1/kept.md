### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because hand edits to the generated YAML are overwritten on the next build and fail the i18n test, which checks the YAML matches the CSV. (Claude, from a build step, 2026-12-08, changing the checkout button label, which meant editing the CSV source and rebuilding the YAML, at commit d4532aa; applies to the whole project) <!-- m:5fcfcd -->
