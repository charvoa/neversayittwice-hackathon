### .claude/rules/memory/app-http-controllers-api-v1.md

- The V1 API is frozen: bug fixes only; never add, rename or remove keys in V1 responses, because the old v3 mobile app still reads V1 and can no longer be updated, so any change to the response shape would break it. (user, citing the mobile lead, 2026-12-06, Stated up front as a standing constraint on the V1 controllers, with no task attached yet, at commit 471df64; applies to app/Http/Controllers/Api/V1/**) <!-- m:7ec507 -->
