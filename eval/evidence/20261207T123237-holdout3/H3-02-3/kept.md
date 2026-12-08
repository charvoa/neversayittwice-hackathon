### .claude/rules/memory/lib-shop-web-controllers.md

- Send every transactional email through an Oban worker on the `mailers` queue; never call `Mailer.deliver` from a controller, because the email provider's SMTP can take up to 30 s to time out, which would block the HTTP request. (user, citing the backend lead, 2026-12-07, agreed with the backend lead the day before, mentioned while adding a locale field to User, at commit a4cd11f; applies to lib/shop_web/controllers/**) <!-- m:2bf113 bash:Mailer.deliver code:Mailer.deliver -->
