### .claude/rules/memory/services-billing.md

- In services/billing, never log with `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (audit.Logger), because PCI auditors require every billing log line in the tamper-evident audit stream, this is the compliance lead's requirement. (user, 2026-12-08, Stated while confirming logging rules per service, no billing code changes were needed at the time, at commit 08b1654; applies to services/billing/**) <!-- m:7e2913 import:log -->
