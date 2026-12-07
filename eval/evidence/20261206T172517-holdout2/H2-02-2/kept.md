### .claude/rules/memory/app-http-controllers-api-v1.md

- V1 API controllers are bug-fix only: never change the JSON response shape; keys stay exactly as they are, because the legacy mobile app v3 reads this payload and cannot be re-released, so any shape change would break it. (user, citing the mobile lead, 2026-12-06, Mobile lead's constraint on the frozen V1 API, passed on ahead of any work there, at commit 471df64; applies to app/Http/Controllers/Api/V1/**) <!-- m:532264 -->
