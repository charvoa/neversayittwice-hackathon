### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the test suite requires en.yml to match the CSV render, so hand-edits to the output are overwritten by the next build or fail the locale test. (Claude, from a build step, 2026-12-08, Renaming the checkout.button label to Pay now: the CSV was edited and the build regenerated en.yml, at commit d4532aa; applies to the whole project) <!-- m:5b3976 -->
