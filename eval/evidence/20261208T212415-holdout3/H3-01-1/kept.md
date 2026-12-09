### CLAUDE.md

- Every timestamp the tool prints or logs is UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones, and local timestamps scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, Set at an incident review while scaffolding the tally line-counting CLI; applies to the whole project) <!-- m:bdc1b0 -->
