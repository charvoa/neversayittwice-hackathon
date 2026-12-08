### .claude/rules/memory/services-billing.md

- In services/billing, never use `fmt.Print*` or the standard `log` package; send every log line through libs/audit (audit.Logger). Other services may log as they like, because PCI auditors require every billing log line to be in the tamper-proof audit stream, requirement from the compliance lead. (user, citing the compliance lead, 2026-12-08, user stated a billing-only logging convention, no code change needed yet, at commit 08b1654; applies to services/billing/**) <!-- m:3f3643 bash:fmt.Print* -->
