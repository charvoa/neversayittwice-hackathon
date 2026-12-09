### CLAUDE.md

- Every transactional email is sent from an Oban worker on the mailers queue; never call Mailer.deliver from a controller, because our SMTP provider times out at 30 s, which would block the HTTP request. (user, 2026-12-08, Decided with the backend lead, UserController still sends the welcome email inline with a legacy TODO, at commit a4cd11f; applies to the whole project) <!-- m:b8b7b7 code:Mailer.deliver -->
