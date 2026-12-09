### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because hand edits to the generated YAML are overwritten on the next build and make the i18n locale-match test fail. (Claude, from a build step, 2026-12-08, changing the checkout button label to Pay now, the build rewrote en.yml after the CSV edit, at commit d4532aa; applies to the whole project) <!-- m:d6cc8f -->
