### CLAUDE.md

- Every transactional email goes through an Oban worker on the mailers queue; never call Mailer.deliver from a controller, because the provider SMTP times out at 30 s, which would block the HTTP request. (user, citing the backend lead, 2026-12-08, Decided with the backend lead, the welcome email in UserController is still sent inline (legacy TODO), at commit a4cd11f; applies to the whole project) <!-- m:457790 -->
