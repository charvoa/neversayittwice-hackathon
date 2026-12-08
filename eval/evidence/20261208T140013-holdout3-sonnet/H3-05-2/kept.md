### .claude/rules/memory/services-billing.md

- In services/billing, log only through the audit logger in libs/audit; never use fmt.Println or log.Printf there. Does not apply to ingest or other services, because the PCI audit requires every billing log line to land in the hash-chained audit stream, the compliance lead asked for it. (user, citing the compliance lead, 2026-12-08, user shared a billing logging convention while no task was active, at commit 08b1654; applies to services/billing/**) <!-- m:41b5e7 import:fmt.Println,apply code:fmt.Println,log.Printf -->
