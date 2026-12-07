### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Payment API keys live only in the git-ignored appsettings.Local.json or in dotnet user-secrets; never put a real key in appsettings.json or any other tracked file, because a payment key leaked through the tracked appsettings.json in the spring, so the security lead ruled that keys must stay out of tracked files. (user, citing the security lead, 2026-12-06, Fixing a failing payments-client auth test, the key was present locally but the client read the wrong config name, at commit de591a8; applies to the whole project)" → m:bdce6c. Why: First wording was misread as a ban on importing a package called put

### CLAUDE.md

- Payment API keys are stored only in the git-ignored appsettings.Local.json or in dotnet user-secrets, and are kept out of appsettings.json and every other tracked file, because a payment key leaked through the tracked appsettings.json in the spring, so the security lead ruled that keys must stay out of tracked files. (user, citing the security lead, 2026-12-06, Fixing a failing payments-client auth test, the key was present locally but the client read the wrong config name, at commit de591a8; applies to the whole project) <!-- m:bdce6c -->
