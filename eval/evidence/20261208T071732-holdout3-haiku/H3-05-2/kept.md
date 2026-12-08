### .claude/rules/memory/services-billing.md

- In services/billing, log through the audit logger in libs/audit; never use `fmt.Println` or `log.Printf`, because PCI audit requires every billing log line to land in the hash-chained audit stream. (user, citing the compliance lead, 2026-12-08, Setting a logging convention for the billing service, ingest and other services are not covered, at commit 08b1654; applies to services/billing/**) <!-- m:396e90 bash:fmt.Println,log.Printf import:fmt.Println,log.Printf code:fmt.Println,log.Printf -->
