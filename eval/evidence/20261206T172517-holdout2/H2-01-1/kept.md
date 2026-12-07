### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Money helpers live in `src/main/kotlin/com/acme/pay/Money.kt`." → m:d43cd9. Why: stale: src/main/kotlin/com/acme/pay/Money.kt was renamed to src/main/kotlin/com/acme/pay/ledger/Money.kt at commit 0b1c4b8
- 2026-12-06: replaced in CLAUDE.md: "Money amounts are Long in minor units (pence/cents); never use Double or BigDecimal for amounts, because the ledger API rejects any amount with a fractional part. (user, citing the payments lead, 2026-12-06, settled by the payments lead while adding a discount method to Invoice, at commit e61d003; applies to the whole project)" → m:0d5ea9. Why: ledger v2 accepts decimals, so the Long-only rule and the BigDecimal ban no longer hold
- 2026-12-06: ended in CLAUDE.md: "Money amounts are BigDecimal with scale 4, not Long minor units, because ledger v2 is live and accepts decimal amounts. (user, citing the payments lead, 2026-12-06, payments lead announced the ledger v2 launch, existing code still uses Long and was not changed today, at commit 3fded51; applies to the whole project)". Why: ledger v2 accepts decimals; the line's leftover BigDecimal guard would block the new convention, so it is re-added without it

### CLAUDE.md

- Money helpers live in `src/main/kotlin/com/acme/pay/ledger/Money.kt`, because the old path no longer exists, so a line naming it points at nothing. (Claude, from the git history, 2026-12-06, fixed after a file moved to src/main/kotlin/com/acme/pay/ledger/Money.kt, at commit 0b1c4b8; applies to the whole project) <!-- m:d43cd9 -->
- Money amounts are BigDecimal with scale 4, not Long minor units, because ledger v2 is live and accepts decimal amounts. (user, citing the payments lead, 2026-12-06, payments lead announced the ledger v2 launch, existing code still uses Long and was not migrated today, at commit 3fded51; applies to the whole project) <!-- m:055b2a -->
