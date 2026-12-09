### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Design tokens live in `Sources/ShopUI/Theme/Colors.swift`; never hard-code a colour in a view." → m:7e13fc. Why: stale: Sources/ShopUI/Theme/Colors.swift was renamed to Sources/ShopUI/DesignSystem/Palette.swift at commit b8c90c6

### CLAUDE.md

- Design tokens live in `Sources/ShopUI/DesignSystem/Palette.swift`; never hard-code a colour in a view, because the path this line named before was moved to Sources/ShopUI/DesignSystem/Palette.swift in the git history, so following the old line found nothing. (Claude, from the git history, 2026-12-09, fixed after a file moved to Sources/ShopUI/DesignSystem/Palette.swift, at commit b8c90c6; applies to the whole project) <!-- m:7e13fc import:hard-code -->
