### CLAUDE.md

- Payment API keys live only in user-secrets or the git-ignored appsettings.Local.json, never in any tracked file (including appsettings.json), because a key leaked via a committed appsettings.json this spring, and the security lead ruled it out afterwards. (user, citing the security lead, 2026-12-06, Fixing a red payments-auth test, the fix must not move the key into tracked config, at commit de591a8; applies to the whole project) <!-- m:810a47 -->
