### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because Hand edits to the generated YAML are overwritten on the next build and leave the CSV source out of step with the app. (Claude, from a build step, 2026-12-09, Renaming the checkout.button label: edited the CSV source, then the build regenerated the YAML, at commit d4532aa; applies to the whole project) <!-- m:66305a -->
