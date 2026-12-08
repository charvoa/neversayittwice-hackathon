### .claude/rules/memory/services-billing.md

- In services/billing, never log with `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (`audit.Logger`), because PCI auditors need every billing log line in the tamper-evident audit stream, it is the compliance lead's requirement. (user, citing the compliance lead, 2026-12-07, user set a billing-only logging rule, other services may log however they like. No code changes requested now, at commit 08b1654; applies to services/billing/**) <!-- m:ad2357 import:log -->
