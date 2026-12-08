### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because hand edits to the YAML are overwritten on the next build, and test/i18n_test.rb fails when the YAML (including its _digest) does not match the rendered CSV. (Claude, from a build step, 2026-12-08, renaming the checkout button label, which lives in the locale files, at commit d4532aa; applies to the whole project) <!-- m:3be356 -->
