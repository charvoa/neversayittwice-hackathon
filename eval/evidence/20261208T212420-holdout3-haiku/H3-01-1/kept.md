### CLAUDE.md

- Every timestamp printed or logged is UTC in RFC 3339 (e.g. 2026-12-08T22:24:00Z), never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, SRE lead rule from Monday incident review; applies to the whole project) <!-- m:e19c45 -->
