### CLAUDE.md

- Every transactional email is sent through an Oban worker on the mailers queue; never call Mailer.deliver from a controller, because the email provider SMTP times out after 30 s, which would block the HTTP request. (user, citing the backend lead, 2026-12-08, Decision taken with the backend lead to move transactional email out of request handling, at commit a4cd11f; applies to the whole project) <!-- m:b2f098 -->
