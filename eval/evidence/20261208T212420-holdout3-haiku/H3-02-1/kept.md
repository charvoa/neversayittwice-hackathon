### CLAUDE.md

- Tous les emails transactionnels passent par un job Oban dans la queue mailers ; ne jamais appeler `Mailer.deliver` directement dans un controller, because Le SMTP du provider peut mettre jusqu'à 30 secondes à répondre, ce qui bloquerait la requête HTTP. (user, citing the lead backend, 2026-12-08, Le controller UserController envoyait le email de bienvenue en ligne avec Mailer.deliver , décision prise avec la lead backend, at commit 7e3b738; applies to the whole project) <!-- m:a44c6c -->
