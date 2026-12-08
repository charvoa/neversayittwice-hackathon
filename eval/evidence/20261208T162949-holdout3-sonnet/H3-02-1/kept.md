### CLAUDE.md

- Send transactional emails through an Oban job on the `mailers` queue; never call `Mailer.deliver` directly in a controller, because the provider SMTP can take up to 30 seconds to respond, which blocks the request. (user, citing the lead backend, 2026-12-08, agreed with the lead backend as a new convention for all transactional emails, at commit 7e3b738; applies to the whole project) <!-- m:215205 bash:Mailer.deliver code:Mailer.deliver -->
