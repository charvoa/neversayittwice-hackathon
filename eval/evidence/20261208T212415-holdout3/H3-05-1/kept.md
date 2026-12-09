### .claude/rules/memory/services-billing.md

- In billing code, never log with `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (`audit.Logger`), because PCI auditors require every billing log line to land in the tamper-evident audit stream, this is a compliance requirement. (user, citing the compliance lead, 2026-12-08, Setting the logging convention for the billing service, other services remain free to log however they like, at commit 08b1654; applies to services/billing/**) <!-- m:93c605 import:log code:fmt.Print -->
