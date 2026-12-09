### CLAUDE.md

- Transactional emails are sent through an Oban job on the mailers queue; never call `Mailer.deliver` directly in a controller, because the provider SMTP can take up to 30 seconds to respond and would block the request. (user, citing the lead backend, 2026-12-08, Decided with the lead backend while adding a locale field to User, at commit 7e3b738; applies to the whole project) <!-- m:2f1a3d bash:Mailer.deliver code:Mailer.deliver -->
