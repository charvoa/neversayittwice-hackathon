### CLAUDE.md

- config/locales/en.yml is generated from locales/source/en.csv by the rake task i18n:build; change labels in the CSV and rebuild, never hand-edit the YAML, because the YAML carries a digest of the source and test/i18n_test.rb fails when it does not match the CSV, so hand edits break the tests and get overwritten on the next build. (Claude, from a build step, 2026-12-08, changing the checkout button label in the storefront locale strings, at commit d4532aa; applies to the whole project) <!-- m:d5552a path:config/locales/en.yml import:hand-edit -->
