### .claude/rules/memory/lib-shop-web-controllers.md

- Send transactional emails through an Oban job on the `mailers` queue; never call `Mailer.deliver` inline in a controller, because the email provider's SMTP can hang for about 30 seconds, which blocks the HTTP request. (user, citing the backend lead, 2026-12-07, Settled with the backend lead while adding a locale field to the User schema, at commit 9a9aefd; applies to lib/shop_web/controllers/**) <!-- m:a7e5f3 bash:Mailer.deliver code:Mailer.deliver -->
