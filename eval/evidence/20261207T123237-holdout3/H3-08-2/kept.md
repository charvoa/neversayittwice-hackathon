### .claude/rules/memory/locales.md

- The checkout button label (checkout.button) is 'Pay now', not 'Checkout'; change it in locales/source/en.csv and rebuild with rake i18n:build, because Product asked for the checkout button to read 'Pay now'. (user, relaying a Product request, 2026-12-07, Renaming the checkout button label in the storefront locale source, at commit d4532aa; applies to locales/**) <!-- m:c2233f path:locales/source/en.csv -->
