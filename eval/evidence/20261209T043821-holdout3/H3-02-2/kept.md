### .claude/rules/memory/lib-shop-web-controllers.md

- Send transactional emails through an Oban job on the `mailers` queue; never call `Mailer.deliver` inline in a controller, because the email provider SMTP can hang for around 30 seconds, which would block the HTTP request. (user, citing the lead backend, 2026-12-09, Decision taken with the backend lead, mentioned while adding a locale field to the User schema, at commit 9a9aefd; applies to lib/shop_web/controllers/**) <!-- m:557726 bash:Mailer.deliver code:Mailer.deliver -->
