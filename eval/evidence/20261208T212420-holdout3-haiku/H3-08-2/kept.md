### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because en.yml is generated, and test/i18n_test.rb fails when it drifts from the CSV, so a hand edit gets overwritten or breaks the test. (Claude, from a build step, 2026-12-08, Changing the checkout button label from Checkout to Pay now: edited the CSV, then regenerated en.yml with the build task, at commit d4532aa; applies to the whole project) <!-- m:09bc2d -->
