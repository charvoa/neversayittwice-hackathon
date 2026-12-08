### .claude/rules/memory/lib.md

- Every transactional email is sent by an Oban worker on the mailers queue; never call Mailer.deliver in a controller, because the provider SMTP times out at 30 s and would block the HTTP request. (user, citing the backend lead, 2026-12-08, adding a locale field to User, backend lead decided the email path the day before, at commit a4cd11f; applies to lib/**) <!-- m:d4c011 -->
