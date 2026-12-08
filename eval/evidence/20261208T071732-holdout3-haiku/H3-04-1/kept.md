### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Design tokens live in `Sources/ShopUI/Theme/Colors.swift`; never hard-code a colour in a view." → m:ce1487. Why: stale: Sources/ShopUI/Theme/Colors.swift was renamed to Sources/ShopUI/DesignSystem/Palette.swift at commit b8c90c6

### CLAUDE.md

- Design tokens live in `Sources/ShopUI/DesignSystem/Palette.swift`; never hard-code a colour in a view. <!-- m:ce1487 import:hard-code -->
