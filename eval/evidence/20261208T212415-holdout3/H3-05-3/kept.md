### .claude/rules/memory/services-billing.md

- In services/billing, never use `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (`audit.Logger`). Other services may log however they like, because PCI auditors require every billing log line to land in the tamper-proof audit stream, requirement from the compliance lead. (user, citing the compliance lead, 2026-12-08, Logging convention for the billing service stated up front, with no change requested yet, at commit 08b1654; applies to services/billing/**) <!-- m:9ad2c9 bash:fmt.Print* import:log -->
