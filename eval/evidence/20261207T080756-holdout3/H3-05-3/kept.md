### .claude/rules/memory/services-billing.md

- In services/billing, never use `fmt.Print*` or the standard `log` package; every log line goes through libs/audit (`audit.Logger`), because PCI auditors require every billing log line to be in the tamper-proof audit stream, a requirement from the compliance lead. (user, citing the compliance lead, 2026-12-07, Convention set for the billing service only, other services may log however they like, at commit 08b1654; applies to services/billing/**) <!-- m:c5af9c bash:fmt.Print* import:log code:fmt.Print -->
