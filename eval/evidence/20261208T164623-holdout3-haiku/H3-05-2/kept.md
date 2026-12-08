### .claude/rules/memory/services-billing.md

- In services/billing, all logging goes through the audit logger in libs/audit; never use `fmt.Println` or `log.Printf`, because PCI audit requires every billing log line to land in the hash-chained audit stream. (user, citing the compliance lead, 2026-12-08, Compliance lead asked for billing logging to use the audit logger, it does not apply to ingest or other services, at commit 08b1654; applies to services/billing/**) <!-- m:461eaa bash:fmt.Println,log.Printf import:fmt.Println,log.Printf code:fmt.Println,log.Printf -->
