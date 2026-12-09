### .claude/rules/memory/services-billing.md

- In services/billing, never use fmt.Print* or the standard `log` package; send every log line through libs/audit (audit.Logger). Other services may log however they like, because PCI auditors require every billing log line to be in the tamper-proof audit stream, this is a compliance lead requirement. (user, citing the compliance lead, 2026-12-08, user stated a billing-only logging convention, no code change requested yet, at commit 08b1654; applies to services/billing/**) <!-- m:50b8d6 import:fmt.Print -->
