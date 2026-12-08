### .claude/rules/memory/services-billing.md

- In services/billing, do not use fmt.Print* or the standard library log package; all logging must go through libs/audit (audit.Logger), because PCI auditors require every billing log line to be in the tamper-proof audit stream, compliance lead requirement. (user, 2026-12-08, Convention set for logging in the billing service, no code change required yet, at commit 08b1654; applies to services/billing/**) <!-- m:a16788 import:fmt.Print,log -->
