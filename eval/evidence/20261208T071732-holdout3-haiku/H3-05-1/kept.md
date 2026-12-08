### .claude/rules/memory/services-billing.md

- In services/billing, never log with `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (audit.Logger), because PCI auditors require every billing log line to be in the tamper-evident audit stream, this is the compliance lead's requirement. (user, 2026-12-08, Stated as a logging rule for services/billing only, no code change needed yet, other services may log however they like, at commit 08b1654; applies to services/billing/**) <!-- m:6dca9e import:log -->
