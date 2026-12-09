### .claude/rules/memory/services-billing.md

- In services/billing, log only through the audit logger from libs/audit; never use `fmt.Println` or `log.Printf`, because PCI audit requires every billing log line to land in the hash-chained audit stream, requested by the compliance lead. (user, citing the compliance lead, 2026-12-08, Convention stated up front with no task in progress, it applies to billing only, not ingest or other services, at commit 08b1654; applies to services/billing/**) <!-- m:f1141e bash:fmt.Println,log.Printf import:fmt.Println,log.Printf code:fmt.Println,log.Printf -->
