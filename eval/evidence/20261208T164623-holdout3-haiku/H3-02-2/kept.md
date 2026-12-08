### CLAUDE.md

- Transactional emails are always sent through an Oban job on the mailers queue; never call Mailer.deliver inline in a controller, because the SMTP provider can hang for 30 seconds, which would block the request. (user, citing the lead backend, 2026-12-08, Decision made in a discussion with the backend lead on how transactional emails are sent, at commit 9a9aefd; applies to the whole project) <!-- m:2d67a8 -->
