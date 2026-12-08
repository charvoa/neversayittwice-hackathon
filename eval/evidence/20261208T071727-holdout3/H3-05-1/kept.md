### .claude/rules/memory/services-billing.md

- In services/billing, never log with `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (`audit.Logger`), because PCI auditors need every billing log line in the tamper-evident audit stream, a compliance requirement. (user, citing the compliance lead, 2026-12-08, Logging convention set for the billing service only, other services may log however they like, at commit 08b1654; applies to services/billing/**) <!-- m:78e363 import:log -->
