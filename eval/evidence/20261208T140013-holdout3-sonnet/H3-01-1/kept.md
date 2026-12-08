### CLAUDE.md

- Every timestamp we print or log is UTC in RFC 3339, never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, Setting up the new tally Rust CLI, rule came from the SRE lead at an incident review; applies to the whole project) <!-- m:bb68d9 -->
