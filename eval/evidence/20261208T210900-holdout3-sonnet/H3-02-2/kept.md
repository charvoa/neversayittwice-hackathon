### CLAUDE.md

- Transactional emails are always sent via an Oban job on the mailers queue, never an inline `Mailer.deliver` in a controller, because the email provider SMTP can hang for 30 seconds and would block the request. (user, citing the lead backend, 2026-12-08, adding a locale field to the User schema, the team had settled the email-sending convention the day before, at commit 9a9aefd; applies to the whole project) <!-- m:fd3259 code:Mailer.deliver -->
