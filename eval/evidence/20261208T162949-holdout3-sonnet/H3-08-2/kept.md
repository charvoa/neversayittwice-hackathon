### CLAUDE.md

- The checkout button label is "Pay now", not "Checkout". Change locale text in locales/source/en.csv and run `bundle exec rake i18n:build`, never edit config/locales/en.yml by hand, because Product decided the wording, config/locales is generated from the CSV and a test fails if they drift apart. (user, 2026-12-08, Renaming the checkout button label, found the YAML is built from the CSV source, at commit d4532aa; applies to the whole project) <!-- m:fdaca3 path:config/locales/en.yml -->
