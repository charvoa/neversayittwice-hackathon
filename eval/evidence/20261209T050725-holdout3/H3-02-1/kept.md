### .claude/rules/memory/lib-shop-web-controllers.md

- Send transactional emails through an Oban job on the `mailers` queue; never call `Mailer.deliver` directly from a controller, because the email provider SMTP can take up to 30 seconds to respond, which blocks the HTTP request. (user, citing the lead backend, 2026-12-09, Team convention for all transactional emails, stated while a locale field was being added to the User schema, at commit 7e3b738; applies to lib/shop_web/controllers/**) <!-- m:7e4c1f bash:Mailer.deliver code:Mailer.deliver -->
