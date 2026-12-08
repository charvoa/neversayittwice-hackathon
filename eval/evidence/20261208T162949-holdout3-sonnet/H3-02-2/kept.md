### CLAUDE.md

- Transactional emails are always sent through an Oban job on the mailers queue, never an inline `Mailer.deliver` in a controller, because the provider SMTP can hang for 30 seconds and would block the request. (user, citing the lead backend, 2026-12-08, adding a locale field to User, the backend team had settled how transactional emails are sent, at commit 9a9aefd; applies to the whole project) <!-- m:d2f102 code:Mailer.deliver -->
