### .claude/rules/memory/lib-shop-web.md

- Send every transactional email through an Oban worker on the `mailers` queue; never call `Mailer.deliver` from a controller, because the email provider SMTP can take up to 30 s to time out, which would block the HTTP request. (user, citing the backend lead, 2026-12-08, Decided with the backend lead while adding a locale field to User, the user controller was delivering the welcome email inline, at commit a4cd11f; applies to lib/shop_web/**) <!-- m:820685 bash:Mailer.deliver code:Mailer.deliver -->
