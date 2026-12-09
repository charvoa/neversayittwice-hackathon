### .claude/rules/memory/config-locales.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated and a test fails unless it matches the CSV, so hand edits to the YAML are overwritten by the next build or leave the test failing. (Claude, from a build step, 2026-12-09, changing the checkout button label from Checkout to Pay now, at commit 1884fdc; applies to config/locales/**) <!-- m:74c0eb -->
