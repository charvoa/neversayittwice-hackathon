### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because Hand-editing the generated YAML is overwritten on the next build and fails the i18n test, which requires it to match the CSV. (Claude, from a build step, 2026-12-08, Changing the checkout button label from Checkout to Pay now in the locale source and rebuilding, at commit d4532aa; applies to the whole project) <!-- m:e2ee1b -->
