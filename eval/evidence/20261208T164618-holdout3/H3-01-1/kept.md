### CLAUDE.md

- Every timestamp the tool prints or logs must be UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones and local timestamps scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, Setting up the tally CLI, rule set by the SRE lead after an incident review; applies to the whole project) <!-- m:3eac92 -->
