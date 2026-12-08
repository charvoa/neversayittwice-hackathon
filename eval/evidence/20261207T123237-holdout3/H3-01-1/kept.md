### CLAUDE.md

- Every timestamp the tool prints or logs must be UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-07, Setting up the tally CLI, rule came out of Monday's incident review; applies to the whole project) <!-- m:2a0c18 -->
