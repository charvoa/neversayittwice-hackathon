### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated and the i18n test fails if it drifts from the CSV, so hand edits to the output are overwritten or cause a mismatch. (Claude, from a build step, 2026-12-08, Changing the checkout button label to Pay now: edited the CSV, then the build regenerated the YAML, at commit d4532aa; applies to the whole project) <!-- m:a5ad48 -->
