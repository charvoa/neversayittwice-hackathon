### CLAUDE.md

- Send every transactional email through an Oban job on the mailers queue, never with `Mailer.deliver` inline in a controller, because the provider SMTP can hang for about 30 seconds, and an inline send would block the HTTP request while it waits. (user, citing the lead backend, 2026-12-08, agreed while adding a locale field to the User schema, at commit 9a9aefd; applies to the whole project) <!-- m:ee7b59 code:Mailer.deliver -->
