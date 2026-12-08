### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the test i18n_test.rb fails when the generated YAML is hand-edited and drifts from the CSV source, and the build rewrites hand edits away. (Claude, from a build step, 2026-12-08, changing the checkout button label to Pay now, edited the CSV source and regenerated the YAML with the build task, at commit d4532aa; applies to the whole project) <!-- m:94f2a9 -->
