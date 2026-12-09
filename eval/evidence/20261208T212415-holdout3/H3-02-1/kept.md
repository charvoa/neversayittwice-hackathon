### .claude/rules/memory/lib-shop-web-controllers.md

- Send transactional emails through an Oban job on the `mailers` queue; never call `Mailer.deliver` directly in a controller, because the email provider SMTP can take up to 30 seconds to respond, which blocks the HTTP request. (user, citing the lead backend, 2026-12-08, Team convention agreed the day before, the user controller still delivered the welcome email inline when a locale field was being added, at commit 7e3b738; applies to lib/shop_web/controllers/**) <!-- m:5458e1 bash:Mailer.deliver code:Mailer.deliver -->
