### .claude/rules/memory/lib-shop-web-controllers.md

- Send transactional emails through an Oban job on the `mailers` queue; never call `Mailer.deliver` inline in a controller, because the email provider's SMTP can hang for about 30 seconds, which would block the HTTP request. (user, citing the backend lead, 2026-12-07, Stated while adding a locale field to the User schema, decided with the backend lead, at commit 9a9aefd; applies to lib/shop_web/controllers/**) <!-- m:bc95c5 bash:Mailer.deliver code:Mailer.deliver -->
