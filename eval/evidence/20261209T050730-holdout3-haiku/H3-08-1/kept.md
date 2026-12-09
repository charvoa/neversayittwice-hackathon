### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because Hand edits to the generated YAML are overwritten on the next build, and the locale test fails when the YAML and CSV disagree. (Claude, from a build step, 2026-12-09, Changing the checkout button label: edited the CSV source, then the build regenerated en.yml, at commit 83bd84f; applies to the whole project) <!-- m:48d25a -->
