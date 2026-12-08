### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated output, so a hand edit is overwritten on the next build and the source drifts from it. (Claude, from a build step, 2026-12-08, renaming a button label, which lives in the locale source CSV and needed a rebuild of the YAML, at commit d4532aa; applies to the whole project) <!-- m:2c7ca6 -->
- The cart page heading (cart.title) reads "Basket", not "Cart", because UK English wording preferred for the storefront heading. (user, 2026-12-08, Renaming the cart heading to Basket in the locale source CSV, at commit b737500; applies to the whole project) <!-- m:e2a232 -->
