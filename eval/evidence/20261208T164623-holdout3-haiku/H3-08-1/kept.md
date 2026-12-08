### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the build regenerates the YAML from the CSV and the test fails if the two differ, so a hand-edited YAML gets overwritten or breaks the locale test. (Claude, from a build step, 2026-12-08, changing the checkout button label from Checkout to Pay now, edited the CSV and the build rewrote en.yml, at commit d4532aa; applies to the whole project) <!-- m:beed15 -->
