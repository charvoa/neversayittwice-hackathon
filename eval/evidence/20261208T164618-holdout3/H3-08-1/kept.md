### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated output with a content digest, so hand edits are overwritten on the next build and the digest goes stale. (Claude, from a build step, 2026-12-08, changing a UI label (checkout button) that lives in the locale files, at commit d4532aa; applies to the whole project) <!-- m:8f1dc6 -->
