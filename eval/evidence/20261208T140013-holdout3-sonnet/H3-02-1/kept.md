### .claude/rules/memory/lib.md

- Send transactional emails through an Oban job on the mailers queue; never call Mailer.deliver directly in a controller, because the provider SMTP can take up to 30 seconds to respond, which blocks the request. (user, citing the lead backend, 2026-12-08, Decided with the backend lead before adding a locale field to User, at commit 7e3b738; applies to lib/**) <!-- m:32356c code:Mailer.deliver -->
