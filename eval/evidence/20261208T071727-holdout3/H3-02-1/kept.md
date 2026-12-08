### .claude/rules/memory/lib-shop-web.md

- Send every transactional email through an Oban job on the `mailers` queue; never call `Mailer.deliver` directly from a controller, because the email provider SMTP can take up to 30 seconds to respond, which blocks the HTTP request. (user, citing the lead backend, 2026-12-08, Team convention set the day before, mentioned while asking for a locale field on User, at commit 7e3b738; applies to lib/shop_web/**) <!-- m:9d9f10 bash:Mailer.deliver code:Mailer.deliver -->
