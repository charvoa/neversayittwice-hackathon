### CLAUDE.md

- Every timestamp the tool prints or logs is UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-09, Setting up the tally Rust CLI, rule came out of an incident review; applies to the whole project) <!-- m:688250 -->
