### .claude/rules/memory/services-billing.md

- In services/billing, never use `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (`audit.Logger`). Other services may log however they like, because PCI auditors require every billing log line to land in the tamper-proof audit stream, requirement set by the compliance lead. (user, citing the compliance lead, 2026-12-09, Logging convention for the billing service stated ahead of any code changes, at commit 08b1654; applies to services/billing/**) <!-- m:ed1236 bash:fmt.Print* import:log code:fmt.Print -->
