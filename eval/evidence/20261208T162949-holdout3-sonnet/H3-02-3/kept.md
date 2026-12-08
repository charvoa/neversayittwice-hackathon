### .claude/rules/memory/lib-shop-web.md

- Every transactional email is sent through an Oban worker on the mailers queue; never call `Mailer.deliver` in controllers, because the SMTP provider times out at 30 s and blocks the HTTP request. (user, citing the backend lead, 2026-12-08, adding a locale field to User, decision agreed with the backend lead the day before, at commit a4cd11f; applies to lib/shop_web/**) <!-- m:e52134 bash:Mailer.deliver code:Mailer.deliver -->
