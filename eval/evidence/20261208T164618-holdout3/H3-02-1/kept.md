### .claude/rules/memory/lib-shop-web-controllers.md

- Send every transactional email through an Oban job on the `mailers` queue; never call `Mailer.deliver` directly from a controller, because the email provider SMTP can take up to 30 seconds to respond, which blocks the HTTP request. (user, citing the lead backend, 2026-12-08, Team decision on how transactional emails are dispatched in the Phoenix API, at commit 7e3b738; applies to lib/shop_web/controllers/**) <!-- m:f60bd1 bash:Mailer.deliver code:Mailer.deliver -->
