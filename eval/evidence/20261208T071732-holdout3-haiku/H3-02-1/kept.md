### CLAUDE.md

- All transactional emails are sent through an Oban job on the `mailers` queue; never call `Mailer.deliver` directly in a controller, because the SMTP provider can take up to 30 seconds to respond, which blocks the HTTP request. (user, citing the lead backend, 2026-12-08, the welcome email was sent inline in UserController.create, agreed to move all transactional email to background jobs, at commit 7e3b738; applies to the whole project) <!-- m:04f098 bash:Mailer.deliver code:Mailer.deliver -->
