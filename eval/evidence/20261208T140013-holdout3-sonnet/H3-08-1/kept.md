### .claude/rules/memory/config-locales.md

- Edit label text in locales/source/*.csv, then run `bundle exec rake i18n:build`; never hand-edit config/locales/*.yml, because the yml files are generated and a test fails if they drift from the csv source. (Claude, after a failed test, 2026-12-08, Changing the checkout button label, a direct yml edit failed the i18n test, at commit d4532aa; applies to config/locales/**, locales/**) <!-- m:6397a6 path:config/locales/*.yml -->

### .claude/rules/memory/locales.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the yml is generated, so hand edits get overwritten by the build and a test fails if it drifts from the csv source. (Claude, from a build step, 2026-12-08, changing the cart page title label from Cart to Basket, at commit bd829ab; applies to locales/**, config/locales/**) <!-- m:f2463f -->
