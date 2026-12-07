### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Money helpers live in `src/main/kotlin/com/acme/pay/Money.kt`." → m:2dd460. Why: stale: src/main/kotlin/com/acme/pay/Money.kt was renamed to src/main/kotlin/com/acme/pay/ledger/Money.kt at commit 2502fe7
- 2026-12-06: replaced in CLAUDE.md: "Represent all money amounts as `Long` in minor units (pence/cents); never use `Double` or `BigDecimal` for amounts, because the ledger API rejects amounts with a fractional part. (user, citing the payments lead, 2026-12-06, adding a percentage discount to Invoice, the payments lead set the convention for all amounts, at commit 7d0fcbd; applies to the whole project)" → m:189c5d. Why: the payments lead changed the money convention for ledger v2

### CLAUDE.md

- Money helpers live in `src/main/kotlin/com/acme/pay/ledger/Money.kt`, because the old path no longer exists, so a line naming it points at nothing. (Claude, from the git history, 2026-12-06, fixed after a file moved to src/main/kotlin/com/acme/pay/ledger/Money.kt, at commit 2502fe7; applies to the whole project) <!-- m:2dd460 -->
- Represent all money amounts as `BigDecimal` with scale 4; no longer use `Long` in minor units, and never `Double`, because ledger v2 accepts amounts with a fractional part. (user, citing the payments lead, 2026-12-06, the payments lead reversed the earlier minor-units convention after the move to ledger v2, no code changed yet, at commit 63fc1bd; applies to the whole project) <!-- m:189c5d -->
