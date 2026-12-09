### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in .claude/rules/memory/services-billing.md: "In services/billing, never log with `fmt.Print*` or the standard `log` package; every log line goes through libs/audit (`audit.Logger`), because PCI auditors need every billing log line in the tamper-evident audit stream, this is a compliance lead requirement. (user, citing the compliance lead, 2026-12-09, Logging convention set for the billing service only, other services may log however they like, at commit 08b1654; applies to services/billing/**)" → m:7823a5. Why: Also guard fmt.Print calls, not just the log import

### .claude/rules/memory/services-billing.md

- In services/billing, never log with `fmt.Print*` or the standard `log` package; every log line goes through libs/audit (`audit.Logger`), because PCI auditors need every billing log line in the tamper-evident audit stream, this is a compliance lead requirement. (user, 2026-12-09, Logging convention set for the billing service only, other services may log however they like, at commit 08b1654; applies to the whole project) <!-- m:7823a5 import:log code:fmt.Print -->
