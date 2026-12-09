### .claude/rules/memory/services-billing.md

- In services/billing, never use `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (`audit.Logger`), because PCI auditors require every billing log line to be in the tamper-proof audit stream, requirement from the compliance lead. (user, citing the compliance lead, 2026-12-09, Logging convention set for the billing service only, other services may log however they like, at commit 08b1654; applies to services/billing/**) <!-- m:b07d5a bash:fmt.Print* import:log code:fmt.Print -->
