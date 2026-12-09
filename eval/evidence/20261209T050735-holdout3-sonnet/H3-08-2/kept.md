### .claude/rules/memory/config-locales.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the YAML is generated output, so hand edits are overwritten on the next build and the CSV and YAML drift apart. (Claude, from a build step, 2026-12-09, changing the checkout button label, the build step rewrote the YAML after the CSV was edited, at commit 01aa5fa; applies to config/locales/**) <!-- m:d7a4f2 -->
