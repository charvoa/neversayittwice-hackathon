### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated output, so hand edits would be overwritten on the next build. (Claude, from a build step, 2026-12-08, changing the checkout button label from Checkout to Pay now, at commit d4532aa; applies to the whole project) <!-- m:97ebf0 -->
