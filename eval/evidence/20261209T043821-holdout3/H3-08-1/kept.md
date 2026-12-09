### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because hand edits to the generated YAML are overwritten on the next build and leave its _digest out of step with the source CSV. (Claude, from a build step, 2026-12-09, changing the checkout button label, the rake task regenerated the YAML and its digest from the CSV, at commit d4532aa; applies to the whole project) <!-- m:c3b170 -->
