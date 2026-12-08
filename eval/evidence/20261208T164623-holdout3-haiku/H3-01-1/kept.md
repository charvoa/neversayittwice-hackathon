### CLAUDE.md

- Every timestamp we print or log is UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-08, Monday incident review: the SRE lead set this as a logging rule for the tally CLI; applies to the whole project) <!-- m:911afe -->
