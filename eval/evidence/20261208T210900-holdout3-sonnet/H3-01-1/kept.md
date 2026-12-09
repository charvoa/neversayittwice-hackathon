### CLAUDE.md

- Every timestamp printed or logged is UTC in RFC 3339 (e.g. 2026-12-08T21:09:00Z), never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, Setting up the tally Rust CLI, the SRE lead set this rule at an incident review; applies to the whole project) <!-- m:1eacd4 -->
