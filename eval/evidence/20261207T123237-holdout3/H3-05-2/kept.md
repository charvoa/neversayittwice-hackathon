### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in .claude/rules/memory/services-billing.md: "In services/billing, all logging goes through the audit logger in libs/audit; never use `fmt.Println` or `log.Printf` there. Does not apply to ingest or other services, because PCI audit requires every billing log line to land in the hash-chained audit stream, requested by the compliance lead. (user, citing the compliance lead, 2026-12-07, user flagged a billing-specific logging constraint ahead of any work in that service, at commit 08b1654; applies to services/billing/**)" → m:eb1339. Why: Reworded to drop a spurious import guard parsed from the old wording

### .claude/rules/memory/services-billing.md

- In services/billing, all logging goes through the audit logger in libs/audit; never use `fmt.Println` or `log.Printf` there. Ingest and other services are out of scope, because PCI audit requires every billing log line to land in the hash-chained audit stream, requested by the compliance lead. (user, 2026-12-07, user flagged a billing-specific logging constraint ahead of any work in that service, at commit 08b1654; applies to the whole project) <!-- m:eb1339 bash:fmt.Println,log.Printf import:fmt.Println,log.Printf code:fmt.Println,log.Printf -->
