### .claude/rules/memory/services-billing.md

- In services/billing, never log with fmt.Print* or the standard log package; all logging goes through libs/audit (audit.Logger). Other services may log however they like, because PCI auditors need every billing log line in the tamper-evident audit stream, this is the compliance lead requirement. (user, citing the compliance lead, 2026-12-08, user stated a billing-only logging convention, no code change requested, at commit 08b1654; applies to services/billing/**) <!-- m:401989 import:log -->
