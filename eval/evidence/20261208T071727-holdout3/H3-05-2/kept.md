### .claude/rules/memory/services-billing.md

- In services/billing, all logging goes through the audit logger in libs/audit; never use `fmt.Println` or `log.Printf` there, because the PCI audit requires every billing log line to land in the hash-chained audit stream. (user, citing the compliance lead, 2026-12-08, Billing logging convention stated up front, with no task attached, ingest and other services are not affected, at commit 08b1654; applies to services/billing/**) <!-- m:0317a5 bash:fmt.Println,log.Printf import:fmt.Println,log.Printf code:fmt.Println,log.Printf -->
