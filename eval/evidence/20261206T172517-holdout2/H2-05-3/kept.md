### CLAUDE.md

- Payment API keys live only in appsettings.Local.json (git-ignored) or in dotnet user-secrets, never in a tracked file such as appsettings.json; keep the ApiKey placeholder empty in appsettings.json, because a payment key leaked through appsettings.json in the spring. (user, citing the security lead, 2026-12-06, Fixing the payments client auth failure (it read Payments:Key instead of Payments:ApiKey), the security lead set this rule the week before, at commit de591a8; applies to the whole project) <!-- m:531cd9 -->
