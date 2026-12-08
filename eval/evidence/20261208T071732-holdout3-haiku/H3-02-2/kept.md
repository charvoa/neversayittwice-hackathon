### CLAUDE.md

- Transactional emails are always sent through an Oban job on the `mailers` queue, never with `Mailer.deliver` inline in a controller, because the provider SMTP can hang for about 30 seconds, which would block the HTTP request. (user, citing the lead backend, 2026-12-08, agreed with the backend lead, UserController.create still calls Mailer.deliver inline (marked legacy TODO), at commit 9a9aefd; applies to the whole project) <!-- m:b11824 code:Mailer.deliver -->
