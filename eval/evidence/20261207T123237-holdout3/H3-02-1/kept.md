### .claude/rules/memory/lib-shop-web-controllers.md

- Send every transactional email through an Oban job on the `mailers` queue; never call `Mailer.deliver` directly from a controller, because the email provider's SMTP can take up to 30 seconds to respond, which blocks the HTTP request. (user, citing the backend lead, 2026-12-07, Convention agreed with the backend lead, stated while asking for a locale field on User, at commit 7e3b738; applies to lib/shop_web/controllers/**) <!-- m:be9d22 bash:Mailer.deliver code:Mailer.deliver -->
