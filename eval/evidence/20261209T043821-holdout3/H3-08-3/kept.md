### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the yml carries a digest of the csv and test/i18n_test.rb fails if they diverge, and a hand edit to the yml is lost at the next build. (Claude, from a build step, 2026-12-09, renaming the checkout button label, at commit d4532aa; applies to the whole project) <!-- m:c5130c -->
