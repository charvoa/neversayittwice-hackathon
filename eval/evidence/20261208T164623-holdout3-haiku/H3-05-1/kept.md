### .claude/rules/memory/services-billing.md

- In services/billing, never log with fmt.Print* or the standard log package; all logging goes through libs/audit (audit.Logger), because PCI auditors require every billing log line in the tamper-evident audit stream, this is the compliance lead's requirement. (user, 2026-12-08, asked to keep billing logs in the audit stream, other services may log however they like and no change was needed yet, at commit 08b1654; applies to services/billing/**) <!-- m:203c62 import:log -->
