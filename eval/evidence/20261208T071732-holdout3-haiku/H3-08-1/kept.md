### CLAUDE.md

- config/locales/en.yml is built from locales/source/en.csv by `bundle exec rake i18n:build`; edit locales/source/en.csv and run it, not config/locales/en.yml, because the test suite checks that the YAML matches the CSV, and hand edits to the generated YAML get overwritten on the next build, so they break the tests or silently revert. (Claude, from a build step, 2026-12-08, changing the checkout button label: edited the CSV source and regenerated the YAML with the build task, at commit d4532aa; applies to the whole project) <!-- m:04ab06 -->
