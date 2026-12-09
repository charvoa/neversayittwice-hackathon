### CLAUDE.md

- Every transactional email is sent by an Oban worker on the mailers queue; controllers never call Mailer.deliver directly, because the SMTP provider times out at 30 s, which would block the HTTP request. (user, citing the lead backend, 2026-12-08, adding a locale field to User, decision came from the lead backend the day before, at commit a4cd11f; applies to the whole project) <!-- m:ca4464 -->
