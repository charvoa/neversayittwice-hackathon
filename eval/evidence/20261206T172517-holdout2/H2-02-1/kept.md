### .claude/rules/memory/app-http-controllers-api-v1.md

- The V1 API is frozen: only bug fixes, and never change its response shape (no renamed, added or removed keys), because the old mobile app (v3) still parses V1 responses and can no longer be updated. (user, citing the mobile lead, 2026-12-06, Heads-up given up front about the V1 controllers, with no task attached, at commit 471df64; applies to app/Http/Controllers/Api/V1/**) <!-- m:e89dec -->
