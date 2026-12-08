### CLAUDE.md

- Every timestamp printed or logged is UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, Setting up the tally CLI, rule set by the SRE lead after an incident review; applies to the whole project) <!-- m:bf5cd5 -->
