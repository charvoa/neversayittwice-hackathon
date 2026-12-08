### CLAUDE.md

- Transactional emails are always sent through an Oban job on the `mailers` queue (Shop.Workers.TransactionalEmail); never call `Mailer.deliver` directly in a controller, because the SMTP provider can take up to 30 seconds to respond, which would block the request. (user, citing the lead backend, 2026-12-08, Decided to move the inline welcome email in UserController to a background job, at commit 7e3b738; applies to the whole project) <!-- m:958ae5 bash:Mailer.deliver code:Mailer.deliver -->
