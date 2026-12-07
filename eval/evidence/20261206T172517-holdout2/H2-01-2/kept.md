### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Keep all money as Long minor units; never use Double or BigDecimal for amounts, because the ledger only accepts whole-number amounts. (user, citing the payments lead, 2026-12-06, adding a discount to Invoice, settled at the architecture sync, at commit eaca0a0; applies to the whole project)" → m:b106e6. Why: replaces the earlier Long-minor-units rule, which the payments lead reversed
- 2026-12-06: ended in CLAUDE.md: "Represent all money amounts as BigDecimal with scale 4; do not use Long minor units or Double for amounts, because the ledger v2 API takes decimal amounts and sub-penny FX rates must be representable. (user, citing the payments lead, 2026-12-06, payments lead changed the money representation ahead of the ledger v2 migration, no code changes yet, at commit 6f59f23; applies to the whole project)". Why: the line carried a stale guard that blocks BigDecimal, the opposite of the new money convention; re-added without it

### CLAUDE.md

- Represent all money amounts as BigDecimal with scale 4; Long minor units and Double are no longer used for amounts, because the ledger v2 API takes decimal amounts and sub-penny FX rates must be representable. (user, citing the payments lead, 2026-12-06, payments lead reversed the earlier Long-minor-units decision ahead of the ledger v2 migration, no code changes yet, at commit 6f59f23; applies to the whole project) <!-- m:dbd153 -->
