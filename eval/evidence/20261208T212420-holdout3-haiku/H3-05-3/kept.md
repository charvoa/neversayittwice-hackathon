### .claude/rules/memory/services-billing.md

- In services/billing, do not use `fmt.Print*` or the standard `log` package; all logging goes through libs/audit (audit.Logger), because PCI auditors require every billing log line to be in the tamper-evident audit stream, compliance lead requirement. (user, citing the compliance lead, 2026-12-08, user stated the logging rule for services/billing, no code change needed yet, at commit 08b1654; applies to services/billing/**) <!-- m:f10640 bash:fmt.Print* import:log code:fmt.Print -->
