### CLAUDE.md

- Transactional emails are always sent through an Oban job on the `mailers` queue, never an inline `Mailer.deliver` in a controller, because the email provider SMTP can hang for 30 seconds, which blocks the request. (user, citing the lead backend, 2026-12-08, adding a locale field to the User schema, backend lead decision shared in passing, at commit 9a9aefd; applies to the whole project) <!-- m:89a568 code:Mailer.deliver -->
