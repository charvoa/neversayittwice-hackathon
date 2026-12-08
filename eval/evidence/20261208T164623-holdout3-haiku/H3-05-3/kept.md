### .claude/rules/memory/services-billing.md

- In services/billing, never use fmt.Print* or the standard log package; send every log line through libs/audit (audit.Logger), because PCI auditors need every billing log line in the tamper-evident audit stream, so any line written outside audit.Logger would be missing from the record the audit relies on (compliance lead’s requirement). (user, 2026-12-08, setting the logging rules for services/billing, other services may log as they like, at commit 08b1654; applies to services/billing/**) <!-- m:fe09c7 import:fmt.Print,log code:fmt.Print -->
