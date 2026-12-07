### .claude/rules/memory/lib-shop-web-controllers.md

- Send every transactional email through an Oban worker on the `mailers` queue; never call `Mailer.deliver` from a controller, because the provider's SMTP times out at 30 s and would block the HTTP request. (user, citing the backend lead, 2026-12-07, adding a locale field to User, the backend lead and the user settled how emails are sent the day before, at commit a4cd11f; applies to lib/shop_web/controllers/**) <!-- m:772492 bash:Mailer.deliver code:Mailer.deliver -->
