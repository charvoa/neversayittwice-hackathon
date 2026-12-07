### .claude/rules/memory/services-billing.md

- In services/billing, never log with `fmt.Print*` or the standard `log` package; every log line goes through libs/audit (`audit.Logger`), because PCI auditors need every billing log line in the tamper-evident audit stream. (user, citing the compliance lead, 2026-12-07, Compliance requirement for the billing service, other services may log however they like, at commit 08b1654; applies to services/billing/**) <!-- m:0e00bd import:log code:fmt.Print -->
