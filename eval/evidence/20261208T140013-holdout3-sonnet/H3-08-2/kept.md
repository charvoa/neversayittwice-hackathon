### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated output, so hand edits are overwritten on the next build and the digest goes stale. (Claude, from a build step, 2026-12-08, changing the checkout button label, found the YAML is rebuilt from the CSV source, at commit d4532aa; applies to the whole project) <!-- m:dfbc6b -->
